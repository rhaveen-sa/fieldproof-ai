"""A real Reonic visit can name its own photo set."""

from backend.app.services import visit_store as vs


def test_visit_1_uses_its_named_photo_set(monkeypatch, tmp_path) -> None:
    captured: dict[str, list[str]] = {}

    def fake_reconcile(request, schema=None):
        captured["photos"] = [p.filename for p in request.photos]
        raise RuntimeError("stop after photo selection")

    monkeypatch.setattr(vs, "reconcile_visit", fake_reconcile)
    store = vs.VisitStore()
    store.reonic_cache_dir = tmp_path
    try:
        store.load_and_reconcile_real_reonic_visit(1, max_photos=6, refresh=True)
    except RuntimeError:
        pass
    assert captured["photos"] == vs.REONIC_VISIT_PHOTOS[1]
    # These photos show a fibre cement roof, a solar roof and an oil boiler. The visit 1 house has none of them.
    for wrong in ("j2dsl7j2dsl7j2ds", "1q04fs1q04fs1q04", "2lwd9u2lwd9u2lwd"):
        assert not any(wrong in name for name in captured["photos"])
