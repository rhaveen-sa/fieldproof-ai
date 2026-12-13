"""The review must repeat what was said at the visit, not a typical case."""

from backend.app.config import settings
from backend.app.services import gemini_pipeline as gp
from backend.app.services.checklist_engine import load_schema_from_dir
from contracts.schemas import (
    PhotoQuality,
    PhotoStage1Result,
    TradeType,
    TranscriptClaim,
    TranscriptSegment,
    VisibleFact,
)

TRADES = [TradeType.PV, TradeType.HEAT_PUMP]


def _claim(topic: str, value: str, speaker: str, segment: int, quote: str, certainty: str = "definite") -> TranscriptClaim:
    return TranscriptClaim(
        topic=topic, claim_value=value, speaker=speaker, segment=segment, quote=quote, certainty=certainty
    )


def _photo(name: str, key: str, value: str, clues: list[str] | None = None) -> PhotoStage1Result:
    return PhotoStage1Result(
        filename=name,
        quality=PhotoQuality(usable=True, issues=[]),
        matched_image_slots=[],
        visible_facts=[VisibleFact(fact_key=key, observed_value=value, confidence=0.9)],
        hazard_clues=clues or [],
    )


def _assemble(photos: list[PhotoStage1Result], claims: list[TranscriptClaim]):
    return gp.assemble_visit_from_stages(
        visit_id="t",
        customer_name="t",
        address="t",
        trades_in_scope=TRADES,
        schema=load_schema_from_dir(settings.resolved_reonic_dir),
        photo_analyses=photos,
        claims=claims,
        voice_notes=[],
    )


BEAVER_GUESS = _claim(
    "roof_tile_type", "Beaver tail", "homeowner", 212, "They're beaver tails, I think.", "homeowner_guess"
)
CORRECTION = _claim(
    "roof_tile_type", "Frankfurt pan tile", "consultant", 213, "These are concrete, Frankfurt pan tiles."
)
OLD_CABINET = _photo("cabinet.jpeg", "fuse_type", "old Diazed screw fuses")


def test_a_corrected_guess_is_not_a_conflict() -> None:
    result = _assemble([_photo("roof.jpeg", "roof_tile_type", "Frankfurt pan tiles")], [BEAVER_GUESS, CORRECTION])
    assert result.conflict_count == 0
    assert {f.code for f in result.flags}.isdisjoint({"ASBESTOS_SUSPICION", "SOURCE_CONFLICT"})


def test_a_photo_that_contradicts_the_consultant_is_still_a_conflict() -> None:
    result = _assemble(
        [_photo("roof.jpeg", "roof_tile_type", "corrugated fibre cement")], [BEAVER_GUESS, CORRECTION]
    )
    assert {"ASBESTOS_SUSPICION", "SOURCE_CONFLICT"} <= {f.code for f in result.flags}


def test_a_price_said_by_the_consultant_replaces_the_typical_price() -> None:
    quote = _claim("quoted_cost", "METER_CABINET_REPLACEMENT: 3500", "consultant", 159, "Thirty-five hundred.")
    typical = _assemble([OLD_CABINET], []).flags[0]
    assert (typical.risk_eur, typical.risk_basis, typical.risk_evidence) == (2500, "typical", None)
    quoted = _assemble([OLD_CABINET], [quote]).flags[0]
    assert (quoted.risk_eur, quoted.risk_basis) == (3500, "quoted")
    assert quoted.risk_evidence is not None and quoted.risk_evidence.segment == 159


def test_a_homeowner_cannot_quote_a_price() -> None:
    guess = _claim("quoted_cost", "METER_CABINET_REPLACEMENT: 900", "homeowner", 5, "Maybe nine hundred?")
    assert _assemble([OLD_CABINET], [guess]).flags[0].risk_eur == 2500


def test_included_work_and_things_not_visible_in_a_photo_are_not_risks() -> None:
    wall = _photo("wall.jpeg", "wall_access", "bare wall", ["No conduit or core-drill penetration visible; no LAN port visible"])
    assert _assemble([wall], []).flags == []
    core = _claim("cable_routing", "core hole", "consultant", 10, "We need a Kernbohrung here.")
    assert "CABLE_ROUTING_PENETRATION" in {f.code for f in _assemble([], [core]).flags}
    included = _claim("included_in_offer", "CABLE_ROUTING_PENETRATION", "consultant", 11, "The core hole is included.")
    assert _assemble([], [core, included]).flags == []


def test_tank_plus_small_heater_is_not_a_hot_water_conflict() -> None:
    boiler = _photo("boiler.jpeg", "hot_water_setup", "gas boiler with hot water tank")
    claims = [
        _claim("hot_water_supply", "Hot water tank", "homeowner", 115, "The boiler heats it."),
        _claim("hot_water_supply", "Instantaneous water heater", "homeowner", 117, "Instantaneous heater."),
    ]
    assert _assemble([boiler], claims).conflict_count == 0
    assert _assemble([boiler], claims[1:]).conflict_count == 1


def test_claims_need_a_real_quote() -> None:
    lines = [
        TranscriptSegment(segment=1, speaker="consultant", timestamp="00:01", text="Thirty-five hundred. And more."),
        TranscriptSegment(segment=2, speaker="homeowner", timestamp="00:02", text="Okay."),
    ]
    kept = gp._keep_grounded_claims(
        [
            _claim("quoted_cost", "METER_CABINET_REPLACEMENT: 3500", "consultant", 2, "Thirty-five hundred."),
            _claim("ownership", "Owner", "homeowner", 2, "I own the house."),
        ],
        lines,
        [],
    )
    assert [(c.topic, c.segment) for c in kept] == [("quoted_cost", 1)]


def test_a_photo_that_rules_out_asbestos_is_not_an_asbestos_risk() -> None:
    clear = _photo("roof.jpeg", "asbestos_risk", "None visible (concrete roof tiles, not corrugated fibre cement)")
    assert _assemble([clear], [CORRECTION]).flags == []
    suspect = _photo("roof.jpeg", "asbestos_risk", "suspected asbestos-containing corrugated fibre cement sheets")
    assert "ASBESTOS_SUSPICION" in {f.code for f in _assemble([suspect], []).flags}
