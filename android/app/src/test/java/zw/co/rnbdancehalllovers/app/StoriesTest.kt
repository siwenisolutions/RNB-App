package zw.co.rnbdancehalllovers.app

import kotlinx.serialization.json.Json
import org.junit.Assert.assertEquals
import org.junit.Test
import zw.co.rnbdancehalllovers.app.data.Content
import zw.co.rnbdancehalllovers.app.data.SocialFeed
import zw.co.rnbdancehalllovers.app.data.SocialState
import java.time.Instant

/* The same shape the live website sends. */
class StoriesTest {
    private val feed = Json { ignoreUnknownKeys = true }.decodeFromString<SocialFeed>("""{"stories":[
        {"key":"u1","id":1,"kind":"story","caption":"Old","at":"2026-12-26T10:00:00.000Z","author":{"id":7,"name":"Me"},"media":[],"mine":true,"look":1},
        {"key":"u2","id":2,"kind":"story","caption":"Hi","at":"2026-12-28T09:00:00.000Z","author":{"id":8,"name":"Tino"},"media":[],"mine":false,"look":2},
        {"key":"u4","id":4,"kind":"story","caption":"","at":"2026-12-28T10:00:00.000Z","author":{"id":8,"name":"Tino"},"media":[{"id":90,"mime":"video/mp4"}],"mine":false,"look":null},
        {"key":"u3","id":3,"kind":"story","caption":"Mine","at":"2026-12-28T08:00:00.000Z","author":{"id":7,"name":"Me"},"media":[{"id":91,"mime":"image/webp"}],"mine":true}]}""")
    private fun groups(hidden: Set<String> = emptySet()) = SocialState(stories = feed.stories).storyGroups(Content(), hidden, Instant.parse("2026-12-28T12:00:00Z"))

    @Test fun oneGroupAPersonYoursFirstAndNothingOlderThanADay() {
        assertEquals(listOf("Your story" to listOf("u3"), "Tino" to listOf("u2", "u4")), groups().map { g -> g.name to g.frames.map { it.key } })
        assertEquals(91, groups()[0].frames[0].photo); assertEquals(90, groups()[1].frames[1].video); assertEquals(2, groups()[1].frames[0].look)
    }
    @Test fun blockedPeopleAreLeftOut() = assertEquals(listOf("Your story"), groups(setOf("by8")).map { it.name })
}
