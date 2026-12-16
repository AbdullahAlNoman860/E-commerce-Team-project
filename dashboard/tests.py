from django.test import SimpleTestCase


class HomeViewTests(SimpleTestCase):
    databases = {"default"}

    def test_homepage_returns_home(self):
        response = self.client.get('/')

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Pre-Order Fresh Harvest")