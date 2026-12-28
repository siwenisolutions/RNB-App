package zw.co.rnbdancehalllovers.app

import kotlinx.serialization.json.Json
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import zw.co.rnbdancehalllovers.app.data.ApiEvent

/* The same shape the live website sends for an event with its own tickets. */
class TicketsTest {
    private val json = Json { ignoreUnknownKeys = true }
    private fun event(tiers: String) = json.decodeFromString<ApiEvent>("""{"id":6,"title":"Shutdown","ticket_url":"","own_tiers":$tiers}""")

    @Test fun ownTicketsOpenOurTicketPage() {
        val e = event("""[{"name":"General","price_cents":1500,"qty":1,"left":5,"sold_out":false}]""")
        assertEquals("https://rnbdancehalllovers.co.zw/events/6", e.buyUrl)
        assertEquals(15.0, e.allTiers[0].amount!!, 0.0)
    }
    @Test fun soldOutIsRead() = assertTrue(event("""[{"name":"VIP","price_cents":4000,"sold_out":true}]""").allTiers[0].soldOut)
    @Test fun noTicketsMeansNoLink() = assertEquals("", event("[]").buyUrl)
    @Test fun onlyKnownReelLinksAreUsed() {
        fun ok(k: String) = zw.co.rnbdancehalllovers.app.data.ApiReel(k).ok
        assertTrue(ok("tt:7722913257337572628") && ok("ig:DhSnu_nsajr") && ok("yt:AW4gc954eG4"))
        assertTrue(!ok("tt:1'><script>") && !ok("https://evil.co") && !ok(""))
    }
}
