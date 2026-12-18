package zw.co.rnbdancehalllovers.app

import org.junit.Assert.assertEquals
import org.junit.Test
import zw.co.rnbdancehalllovers.app.data.Places
import zw.co.rnbdancehalllovers.app.data.Text

class PlacesTest {
    @Test fun capitalsBecomeTitleCase() = assertEquals("Tiger’s Milk, Harare", Text.clean("TIGER’S MILK, HARARE"))
    @Test fun mixedCaseIsKept() = assertEquals("Old Is The New Vibe: Sandton, JHB", Text.clean("Old Is The New Vibe: Sandton, JHB"))

    @Test fun venueAndCityAreSplit() {
        val p = Places.of("TIGER’S MILK, HARARE", "The R&B Dancehall Lovers Shutdown")
        assertEquals("Tiger’s Milk", p.venue)
        assertEquals("Harare", p.city)
        assertEquals("ZW", p.country)
    }

    @Test fun cityFromTitleWhenVenueHasNone() {
        val p = Places.of("Maracanã", "Old Is The New Vibe: Sandton, JHB")
        assertEquals("ZA", p.country)
    }
}
