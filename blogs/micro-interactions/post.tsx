import Link from "@/components/site/link";
import { BlogVideo } from "@/components/site/blog-client";
import { Figure, H2, H3, Live, Takeaway } from "@/components/site/blog-parts";
import { ChipTraceButtonDemo } from "@/items/chip-trace-button/demo";
import { ClickPopDemo, ParticleWakeDemo } from "@/generated/items/blog-demos";
import { SettleCounterDemo } from "@/items/settle-counter/demo";

const MEDIA = "/blogs/micro-interactions";

/**
 * "Micro-interactions in UI design: the small moments people actually feel", by Vraj (2026-12-01).
 * Rewritten 2026-12-02 with impeccable-seo-writing, before it went live (so `published` stays).
 * The same words, as plain markdown for X, LinkedIn, Substack and Medium, live in the project
 * files (blogs/micro-interactions/micro-interactions.md). Change both when the words change.
 * Two figures are stageshow videos (public/blogs/micro-interactions); the rest are the real items, live.
 */
export function Post() {
  return (
    <>
      <p>Nobody tells a friend &ldquo;the button had a 420 millisecond ease-out.&rdquo; They say &ldquo;it just feels nice.&rdquo;</p>
      <p>
        A micro-interaction is a small piece of feedback that answers one action in an interface: a button that gives a little when
        you press it, a number that settles instead of jumping, a toast that says &ldquo;Link copied.&rdquo; In UI design, these
        moments decide whether a product feels careful or careless, even though nobody notices them on purpose. Below are the seven
        rules I use to keep them subtle, and four examples from Impeccable UI that run live on this page.
      </p>

      <H2 id="what-is-a-micro-interaction">What is a micro-interaction?</H2>
      <p>
        A micro-interaction is one small moment built around one small task. You press a button, flip a switch, copy a link, like a
        post, and something tells you it worked. Alita Kendrick at Nielsen Norman Group describes it as a{" "}
        <a href="https://www.nngroup.com/articles/microinteractions/" target="_blank" rel="noopener noreferrer">
          trigger paired with feedback
        </a>{" "}
        (2018). Her examples include pull-to-refresh, a swipe animation and the unread count on an email app.
      </p>
      <p>
        Dan Saffer wrote the book on them, called <em>Microinteractions</em>, and splits each one into four parts. I still think about
        them this way:
      </p>
      <ul>
        <li>
          <strong>Trigger:</strong> what starts it. Your click or tap, or the system itself, like a new message arriving.
        </li>
        <li>
          <strong>Rules:</strong> what is allowed to happen.
        </li>
        <li>
          <strong>Feedback:</strong> what you see, hear or feel that tells you what happened.
        </li>
        <li>
          <strong>Loops and modes:</strong> what changes when it happens again, or for the hundredth time.
        </li>
      </ul>
      <p>Most of the craft lives in the third part. Feedback is the part people feel.</p>

      <H2 id="why-they-matter">Why are micro-interactions important?</H2>
      <p>
        Micro-interactions tell people that an action worked, make a wait feel looked after, teach how the interface behaves, and show
        that someone cared about the details. Each of those is below, with the research behind the first two.
      </p>

      <H3 id="did-that-work">They answer &ldquo;did that work?&rdquo;</H3>
      <p>
        Every click asks a tiny question. A button that doesn&rsquo;t react leaves you guessing, so you click again. And again. Now
        you&rsquo;ve sent the same invite three times.
      </p>
      <Figure caption="The same card twice. On the left, nothing answers the click, so it gets three. On the right, the button presses in, says Sending, then Invite sent.">
        <div className="blog-figure-box">
          <BlogVideo
            name={`${MEDIA}/answer`}
            ratio="600 / 324"
            label="Two invite cards. The left button doesn't react, so it gets clicked three times and Maya gets three invites. The right button presses in, shows Sending, then Invite sent."
          />
        </div>
      </Figure>
      <p>
        The first of Jakob Nielsen&rsquo;s{" "}
        <a href="https://www.nngroup.com/articles/ten-usability-heuristics/" target="_blank" rel="noopener noreferrer">
          ten usability heuristics
        </a>{" "}
        is visibility of system status: keep people informed about what is going on. His{" "}
        <a href="https://www.nngroup.com/articles/response-times-3-important-limits/" target="_blank" rel="noopener noreferrer">
          response time limits
        </a>{" "}
        (from <em>Usability Engineering</em>, 1993) put the line for feeling instant at 0.1 second. A press state inside that window is
        the cheapest way to keep the promise. It says &ldquo;I heard you.&rdquo;
      </p>

      <H3 id="waiting-feels-shorter">They make waiting feel looked after</H3>
      <p>
        You can&rsquo;t always make the server faster. You can always show that something is happening. Nielsen&rsquo;s same limits
        say that once a wait passes one second, people need a sign the computer is working, and past ten seconds they need to see
        progress and a way to stop. A label that changes to &ldquo;Sending&rdquo;, or a line that fills, is that sign.
      </p>

      <H3 id="teach-without-words">They teach without words</H3>
      <p>
        A drawer that slides in from the right tells you it will leave to the right. A card that lifts a little says &ldquo;you can pick
        me up.&rdquo; Good motion is a manual nobody has to read.
      </p>

      <H3 id="someone-cared">They show that someone cared</H3>
      <p>
        This is the one I care about most. People can&rsquo;t explain why one app feels premium and another feels cheap, but they feel
        it. Small, honest feedback is how a product says &ldquo;a human made this, for a human.&rdquo; It&rsquo;s the whole reason
        Impeccable exists: let&rsquo;s make something for humans once again.
      </p>
      <Takeaway>a micro-interaction is the product answering you.</Takeaway>

      <H2 id="keep-them-subtle">Seven rules for subtle micro-interactions</H2>
      <p>
        Give every motion a job, keep it short and close to the pointer, and let people turn it off. Micro-interactions are easy to
        overdo: one bounce is charming, fifty bounces is a headache. These are the seven rules I follow for everything I build.
      </p>

      <H3 id="give-every-motion-a-job">1. Give every motion a job</H3>
      <p>
        Before I animate anything, I finish this sentence: &ldquo;This tells the person that&hellip;&rdquo; It worked. This is new.
        This came from there. Wait a second. If I can&rsquo;t finish the sentence, the animation doesn&rsquo;t ship.
      </p>

      <H3 id="come-in-slow-leave-fast">2. Come in slow, leave fast</H3>
      <p>
        This rule came from a mistake. The first version of my Chip Trace button drew its circuit lines in fast and faded them out
        slowly. It felt snappy and, honestly, immature. So I flipped it. Now the lines draw out calmly, hold for a breath, and leave in
        about a quarter of a second.
      </p>
      <Figure caption="Same toast, two speeds: it rises in over 600 ms with a soft landing, and drops away in 200 ms.">
        <div className="blog-figure-box">
          <BlogVideo
            name={`${MEDIA}/timing`}
            ratio="600 / 360"
            label="A Link copied toast rises in slowly, holds, then leaves quickly. A timing card under it fills a 600 ms bar on the way in and a 200 ms bar on the way out."
          />
        </div>
      </Figure>
      <p>
        An entrance is a little story: something arrives and settles. An exit should just get out of the way. I now use this on
        everything, and it&rsquo;s the single change that made my work feel the most grown up. Press and hold the button below to feel
        it.
      </p>
      <Figure caption="Press and hold. The traces draw out slowly behind the button, stay while you hold, and leave fast when you let go." link={{ href: "/docs/chip-trace-button", label: "Chip Trace button" }}>
        <Live>
          <ChipTraceButtonDemo />
        </Live>
      </Figure>

      <H3 id="stay-where-the-eye-is">3. Stay where the eye already is</H3>
      <p>
        The best feedback happens at the point of attention: under your finger, at your cursor, on the thing you pressed. A message in a
        far corner of the screen is one the person has to go looking for. That&rsquo;s why every click effect I make pops right at the
        tip of the pointer.
      </p>

      <H3 id="small-quiet-short">4. Keep it between 150 and 600 milliseconds</H3>
      <p>
        Most of my feedback lasts between 150 and 600 milliseconds and moves a few pixels. If someone watching over your shoulder
        notices it, it&rsquo;s probably too loud. It should be obvious to the person clicking and almost invisible to everyone else.
      </p>

      <H3 id="the-100th-time-test">5. Pass the 100th-time test</H3>
      <p>
        You see a micro-interaction once and love it. Your users see it a thousand times. So I click everything a hundred times before
        I keep it. If it&rsquo;s annoying by click twenty, it goes.
      </p>

      <H3 id="only-move-what-changed">6. Only move what changed</H3>
      <p>
        When a number goes from 7,329 to 8,329, only the 7 should move. Everything else stays still so you can keep reading, and the
        motion points at the change. My Settle counter does this: the changed digit counts up, arrives a little big and faint, and
        settles into place.
      </p>
      <Figure caption="Press Change number. Only the digits that change count to the new number and settle; the rest stay still." link={{ href: "/docs/settle-counter", label: "Settle counter" }}>
        <Live>
          <SettleCounterDemo />
        </Live>
      </Figure>

      <H3 id="respect-the-person">7. Let people turn it off</H3>
      <p>
        Motion can make some people dizzy or sick, especially people with vestibular disorders. WCAG&rsquo;s{" "}
        <a
          href="https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions"
          target="_blank"
          rel="noopener noreferrer"
        >
          Animation from Interactions
        </a>{" "}
        rule (2.3.3, level AAA) asks that motion started by an interaction can be switched off. So everything I build reads the{" "}
        <a
          href="https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion"
          target="_blank"
          rel="noopener noreferrer"
        >
          prefers-reduced-motion
        </a>{" "}
        setting and falls back to a simple fade or a still picture. Phones have no hover, so nothing important ever hides behind one.
        And an effect must never block a click, a scroll or text selection. Feedback should never get in the way of the thing it&rsquo;s
        giving feedback on.
      </p>
      <Takeaway>every motion needs a reason, a short life, and a way out for people who don&rsquo;t want it.</Takeaway>

      <H2 id="on-impeccable-ui">Micro-interaction examples you can try here</H2>
      <p>
        Impeccable UI is a free, animation-first React library, so the site itself is my testing ground. These four small moments run
        on it right now: a click burst, a sound on important buttons, a word made of dots and a bulb-shaped theme switch. Each one
        taught me something.
      </p>

      <H3 id="the-click-burst">The click burst</H3>
      <p>
        Click anywhere on this page with a mouse. Four short lines fan out above your pointer and fade in 420 milliseconds. Its only job
        is a tiny &ldquo;I felt that&rdquo; on every click. It skips touch screens, because your finger hides it anyway, and it switches
        off with reduced motion. People liked it enough that I turned it into a component, Click Pop, with five styles.
      </p>
      <Figure caption="Click anywhere in the card, and pick a style. Each pop lives for less than a second, right at the pointer." link={{ href: "/docs/click-pop", label: "Click Pop" }}>
        <Live>
          <ClickPopDemo />
        </Live>
      </Figure>

      <H3 id="the-sound">The sound on important buttons</H3>
      <p>
        Press &ldquo;Browse components&rdquo; on the <Link href="/">home page</Link> and you hear a soft tock. I once gave every button
        on the site a click sound. It took me about one afternoon to hate it. Now only the important calls to action make that sound:
        Browse components, Star on GitHub, Talk to Vraj. Sound is the loudest feedback you have, so it should be the rarest.
      </p>

      <H3 id="particle-wake">Particle Wake</H3>
      <p>
        Move your pointer through a word made of dots and they scatter like dust, then drift home one by one over about two seconds.
        Its only job is delight, so I keep it quiet and small, and it goes to sleep when you leave it alone.
      </p>
      <Figure caption="Sweep your pointer through the word, or drag a finger sideways on a phone." link={{ href: "/docs/particle-wake", label: "Particle Wake" }}>
        <Live>
          <ParticleWakeDemo />
        </Live>
      </Figure>

      <H3 id="the-bulb">The bulb</H3>
      <p>
        The theme switch at the top of the <Link href="/docs">docs</Link> is a little hanging bulb. In light mode it&rsquo;s broken.
        Switch to dark and the light squeezes back into it, and it mends itself. It&rsquo;s a joke, and it&rsquo;s also clear feedback:
        you can see exactly what you did.
      </p>

      <H2 id="checklist">Six questions before you ship a micro-interaction</H2>
      <ul>
        <li>Can I say its job in one sentence?</li>
        <li>Does it come in calm and leave quickly?</li>
        <li>Does it happen where the person is already looking?</li>
        <li>Will it still feel good the hundredth time?</li>
        <li>Does it respect reduced motion, and work without hover?</li>
        <li>Does it stay out of the way of clicks, scrolling and reading?</li>
      </ul>

      <H2 id="the-small-stuff">Use them in your own project</H2>
      <p>
        Big features get people to try a product. Small moments make them stay. Every item in Impeccable UI is built around that
        belief. The Chip Trace button and Settle counter are free and MIT licensed. Click Pop and Particle Wake are part of{" "}
        <Link href="/pricing">Pro</Link>. Each one comes with the code and two prompts for your AI tool, so you can blend it into your
        own project instead of pasting in something that feels like it came from somewhere else.
      </p>
      <p>
        If you build something with them, I&rsquo;d love to see it. Find me on X at{" "}
        <a href="https://x.com/vrajsensei" target="_blank" rel="noopener noreferrer">
          @vrajsensei
        </a>
        .
      </p>
      <p>Vraj</p>
    </>
  );
}
