from django.db import models


class HeroBanner(models.Model):
    class Placement(models.TextChoices):
        SLIDER = "slider", "Main carousel"
        SIDE = "side", "Side banner"

    title = models.CharField(max_length=120, blank=True)
    subtitle = models.CharField(max_length=255, blank=True)
    placement = models.CharField(
        max_length=10,
        choices=Placement.choices,
        default=Placement.SLIDER,
    )
    image = models.ImageField(
        upload_to="home/hero/",
        help_text=(
            "Recommended dimensions: main carousel 1600 x 600 px; "
            "side banner 800 x 600 px."
        ),
    )
    link = models.CharField(
        max_length=500,
        blank=True,
        help_text="Optional destination URL for the banner.",
    )
    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["placement", "order", "id"]
        constraints = [
            models.UniqueConstraint(
                fields=["placement"],
                condition=models.Q(placement="side"),
                name="unique_home_side_hero_banner",
            )
        ]
        verbose_name = "Hero banner"
        verbose_name_plural = "Hero banners"

    def __str__(self):
        return self.title or self.get_placement_display()