from pathlib import Path

from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[1]
ORIGINAL = ROOT / "assets" / "screenshots" / "original"
PROCESSED = ROOT / "assets" / "screenshots" / "processed"


JOBS = {
    "today-populated-current.png": {
        "screen-today.webp": (0, 108, 1080, 2340),
        "dashboard-focus.webp": (0, 108, 1080, 2340),
    },
    "quick-add-populated-current.png": {
        "quick-add-focus.webp": (0, 108, 1080, 2340),
    },
    "activity-picker-current.png": {
        "activity-picker.webp": (0, 108, 1080, 2340),
    },
    "activity-running-current.png": {
        "activity-running.webp": (0, 108, 1080, 2340),
    },
    "insights-populated-current.png": {
        "screen-insights.webp": (0, 108, 1080, 2340),
    },
    "insights-current-lower.png": {
        "achievements-focus.webp": (0, 108, 1080, 2340),
    },
    "settings-current-lower.png": {
        "reminders-focus.webp": (0, 108, 1080, 2340),
    },
    "settings-privacy.png": {
        "privacy-focus.webp": (0, 108, 1080, 2340),
    },
    "share-card-current.png": {
        "share-card.webp": (0, 108, 1080, 2340),
    },
    "onboarding-welcome-source.png": {
        "onboarding-welcome.webp": (0, 108, 1080, 2340),
    },
    "onboarding-activities-source.png": {
        "onboarding-activities.webp": (0, 108, 1080, 2340),
    },
    "onboarding-widgets-source.png": {
        "onboarding-widgets.webp": (0, 108, 1080, 2340),
    },
    "onboarding-reminders-source.png": {
        "onboarding-reminders.webp": (0, 108, 1080, 2340),
    },
    "onboarding-appearance-source.png": {
        "onboarding-appearance.webp": (0, 108, 1080, 2340),
    },
    "onboarding-goal-source.png": {
        "onboarding-goal.webp": (0, 108, 1080, 2340),
    },
}


WIDGET_JOBS = {
    "widget-source.png": {
        "widget-full.webp": ((50, 136, 1030, 656), 62),
    },
    "widget-compact-source.png": {
        "widget-compact.webp": ((50, 684, 266, 1205), 62),
    },
}


def save_webp(image: Image.Image, destination: Path, max_width: int = 920) -> None:
    if image.width > max_width:
        ratio = max_width / image.width
        image = image.resize(
            (max_width, round(image.height * ratio)), Image.Resampling.LANCZOS
        )
    image.save(destination, "WEBP", quality=88, method=6)


def crop_widget(image: Image.Image, bounds: tuple[int, int, int, int], radius: int) -> Image.Image:
    """Isolate the real rounded widget while removing the launcher wallpaper."""
    widget = image.crop(bounds).convert("RGBA")
    scale = 4
    mask = Image.new("L", (widget.width * scale, widget.height * scale), 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        (scale, scale, widget.width * scale - scale - 1, widget.height * scale - scale - 1),
        radius=radius * scale,
        fill=255,
    )
    mask = mask.resize(widget.size, Image.Resampling.LANCZOS)
    widget.putalpha(mask)
    return widget


def main() -> None:
    PROCESSED.mkdir(parents=True, exist_ok=True)
    for source_name, variants in JOBS.items():
        source = ORIGINAL / source_name
        if not source.exists():
            raise FileNotFoundError(source)
        with Image.open(source) as image:
            for output_name, bounds in variants.items():
                save_webp(image.crop(bounds), PROCESSED / output_name)

    for source_name, variants in WIDGET_JOBS.items():
        source = ORIGINAL / source_name
        if not source.exists():
            raise FileNotFoundError(source)
        with Image.open(source) as image:
            for output_name, (bounds, radius) in variants.items():
                save_webp(crop_widget(image, bounds, radius), PROCESSED / output_name)


if __name__ == "__main__":
    main()
