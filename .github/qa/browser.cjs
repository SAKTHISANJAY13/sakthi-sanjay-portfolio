const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: [
      "--disable-dev-shm-usage",
      "--autoplay-policy=no-user-gesture-required",
    ],
    timeout: 15000,
  });
  try {
    for (const width of [1440, 768, 390, 320]) {
      const page = await browser.newPage({
        baseURL: process.argv[2] || "http://127.0.0.1:4185",
        viewport: { width, height: 900 },
        hasTouch: width <= 390,
        reducedMotion: width === 768 ? "no-preference" : "reduce",
      });
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      if (width === 320)
        await page.addInitScript(() => {
          if (sessionStorage.getItem("testedBlock")) return;
          sessionStorage.setItem("testedBlock", "yes");
          const play = HTMLMediaElement.prototype.play;
          HTMLMediaElement.prototype.play = function () {
            HTMLMediaElement.prototype.play = play;
            return Promise.reject(
              new DOMException("Gesture required", "NotAllowedError"),
            );
          };
        });
      await page.goto(process.argv[2] || "http://127.0.0.1:4185");
      const intro = page.locator("#intro");
      await intro.waitFor();
      await page.waitForTimeout(1500);
      assert(await page.locator("audio").evaluate((a) => a.paused));
      await page.screenshot({ path: "/tmp/preview-launch-" + width + ".png" });
      await page.locator(".intro-sound button").last().click();
      await page.locator(".intro-sound button").first().click();
      if (width === 768) await page.locator("#launch").press("Enter");
      else if (width === 390) await page.locator("#launch").tap();
      else await page.locator("#launch").click();
      assert(await intro.isHidden());
      assert.equal(await page.evaluate(() => scrollY), 0);
      assert.equal(
        await page
          .locator("h1")
          .textContent()
          .then((t) => t.replace(/\s/g, "")),
        "Hey,I’mSakthi.Ibuildsoftware.",
      );
      assert(
        await page
          .locator(".portrait .exposure > img")
          .evaluate((i) => i.complete && i.naturalWidth > 0),
      );
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        "page width " + width,
      );
      await page.locator(".byte img").evaluate((img) => img.decode());
      await page.evaluate(() => document.fonts.ready);
      assert(
        await page
          .locator(".byte img")
          .evaluate(
            (img) =>
              Math.abs(img.offsetHeight - img.offsetWidth) < 2 &&
              Math.abs(img.parentElement.offsetHeight - img.offsetHeight) < 2,
          ),
        "Byte face alignment at " + width,
      );
      if (width === 768) {
        await page.mouse.move(50, 180);
        await page.waitForFunction(() =>
          document.querySelector(".byte").style.transform.includes("rotateY(-"),
        );
        await page.mouse.move(767, 400);
        await page.waitForFunction(
          () =>
            !document
              .querySelector(".byte")
              .style.transform.includes("rotateY(-"),
        );
      }
      if (width >= 320)
        await page.screenshot({ path: "/tmp/preview-" + width + ".png" });
      {
        const voice = page.locator(".voice");

        if (width === 320) {
          await page.locator('.voice[aria-pressed="false"]').waitFor();
          await voice.click();
        }
        await page.locator(".byte.talking").waitFor({ timeout: 3500 });
        assert.equal(await voice.getAttribute("aria-pressed"), "true");
        assert.match(
          await page.locator("audio").evaluate((a) => a.currentSrc),
          /top\.mp3$/,
        );
        await page.locator(".byte").click();
        await page.waitForFunction(
          () =>
            document.querySelector("audio").currentSrc.endsWith("/tip0.mp3") &&
            !document.querySelector("audio").paused,
        );
        assert.equal(
          await page.locator(".byte").getAttribute("data-mood"),
          "curious",
        );
        await voice.click();
        assert.equal(
          await page.locator("audio").evaluate((a) => a.paused),
          true,
        );
        assert.equal(await page.locator(".talking").count(), 0);
        await page.locator("#ask").click();
        const ask = async (text) => {
          await page.locator("#question").fill(text);
          await page.locator("#question").press("Enter");
        };
        await ask("What projects has Sakthi built?");
        assert.equal(
          await page.locator("audio").evaluate((a) => a.paused),
          true,
        );
        await page.locator("#prompts button").first().click();
        await page.locator("#chat-audio").click();
        await page.waitForFunction(
          () =>
            document
              .querySelector("audio")
              .currentSrc.endsWith("/answers/proofwork.mp3") &&
            !document.querySelector("audio").paused,
          null,
          { timeout: 4000 },
        );
        await ask("How does it work?");
        await page.waitForFunction(
          () =>
            document
              .querySelector("audio")
              .currentSrc.endsWith("/answers/grading.mp3") &&
            !document.querySelector("audio").paused,
          null,
          { timeout: 4000 },
        );
        await page.screenshot({ path: "/tmp/preview-chat-" + width + ".png" });
        await page.locator("#chat-audio").click();
        await ask("What is his phone number?");
        assert.match(
          await page.locator("#conversation p").last().textContent(),
          /don’t have/,
        );
        await page.keyboard.press("Escape");
        await page.locator("#cmd").fill("help");
        await page.locator("#cmd").press("Enter");
        assert.match(
          await page.locator(".response").textContent(),
          /proofwork/,
        );
        await page.locator("#cmd").fill("open work");
        await page.locator("#cmd").press("Enter");
        await page.waitForURL("**/#work");
        await page
          .locator(".guide.docked .speaking")
          .waitFor({ state: "attached", timeout: 5000 });
        await page.waitForFunction(
          () =>
            getComputedStyle(document.querySelector(".speech")).opacity === "1",
        );
        assert.match(await page.locator(".speech").textContent(), /ProofWork/);
        await page.screenshot({ path: "/tmp/preview-tour-" + width + ".png" });
        await page.locator(".menu").click();
        await page.keyboard.press("Escape");
        assert.equal(
          await page.locator(".menu").getAttribute("aria-expanded"),
          "false",
        );
        await page.locator(".menu").click();
      }
      await page.locator('header nav a[href="#work"]').click();
      await page.getByRole("button", { name: "Next project" }).click();
      await page.locator("article#devcollab").waitFor();
      await page.getByRole("button", { name: "Previous project" }).click();
      for (const stage of ["Evidence", "Discovery", "Submission"]) {
        const button = page
          .locator(".proof-controls")
          .getByRole("button", { name: stage });
        await button.click();
        assert.equal(await button.getAttribute("aria-pressed"), "true");
      }
      if (width === 1440 || width === 390)
        await page
          .locator("#proofwork")
          .screenshot({ path: "/tmp/preview-proof-" + width + ".png" });
      assert.equal(await page.locator(".project-index a").count(), 3);
      assert.equal(await page.locator("section#proofwork").count(), 0);
      await page.getByRole("button", { name: "Lagoon", exact: true }).click();
      assert.equal(
        await page.locator("html").getAttribute("data-tone"),
        "Lagoon",
      );
      for (const id of ["devcollab", "origin"]) {
        await page.locator('.project-index a[href="#' + id + '"]').click();
        const panel = page.locator("#" + id);
        assert(await panel.isVisible());
        for (const j of [1, 2, 0]) {
          await panel.locator("[data-step]").nth(j).click();
          assert.equal(await panel.getAttribute("data-stage"), String(j));
        }
        await panel.locator("summary").focus();
        await page.keyboard.press("Enter");
        assert(await panel.locator("details").evaluate((e) => e.open));
        if (width === 1440 && id === "origin")
          await panel.screenshot({ path: "/tmp/case.png" });
        await panel.locator("summary").click();
      }
      const player = page.getByRole("button", { name: "Play walkthrough" });
      await player.click();
      await page.waitForFunction(
        () => document.querySelector("#origin").dataset.stage === "1",
      );
      await page.getByRole("button", { name: "Pause walkthrough" }).click();
      await page
        .locator("#toolkit")
        .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
      await page
        .locator(".skills img")
        .evaluateAll((imgs) => Promise.all(imgs.map((img) => img.decode())));
      await page.waitForTimeout(800);
      await page.screenshot({ path: "/tmp/preview-tools-" + width + ".png" });
      const filter = page.getByRole("combobox", { name: "Filter by category" });
      await filter.selectOption("Databases");
      assert.equal(await page.locator(".skills li").count(), 4);
      await filter.selectOption("All");
      const search = page.getByRole("searchbox");
      await search.fill("redis");
      assert.equal(await page.locator(".skills li").count(), 1);
      await search.fill("not-a-listed-tool");
      assert(await page.getByRole("status").isVisible());
      await search.fill("");
      await page.locator('.project-routes a[href="#origin"]').click();
      await page.waitForSelector("article#origin");
      await page.locator('.project-index a[href="#origin"]').click();
      await page.reload();
      async function checkHome() {
        await intro.waitFor();
        assert.equal(
          await page
            .locator(".intro-sound button")
            .last()
            .getAttribute("aria-pressed"),
          "true",
        );
        await page.locator("#skip-intro").click();
        assert(await intro.isHidden());
        await page.locator("article#proofwork").waitFor();
        await page.waitForFunction(
          () => !location.hash && window.scrollY === 0,
          null,
          { timeout: 2500 },
        );
        assert(await page.locator('nav a[href="#top"][aria-current]').count());
      }
      await checkHome();
      await page.goto("/?visit=direct#practice");
      await checkHome();
      await page
        .locator("#toolkit")
        .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
      const rows = page.locator(".skill-row");
      assert.equal(await rows.count(), 7);
      const visibleTools = page.locator(".skill-row li:visible");
      const count = await visibleTools.count();
      assert(count > 20);
      for (const target of [
        rows.first().locator("h3"),
        rows.first().locator("li").first(),
        rows.last().locator("li").last(),
      ]) {
        if (width <= 390) await target.tap();
        else await target.click();
        assert.equal(await visibleTools.count(), count);
      }
      await page.reload();
      await checkHome();
      for (const a of await page.locator('a[href^="#"]').all())
        assert((await page.locator(await a.getAttribute("href")).count()) > 0);
      const resume = await page.request.get("/assets/sakthi-sanjay-resume.pdf");
      assert.equal(resume.status(), 200);
      assert.equal((await resume.body()).subarray(0, 4).toString(), "%PDF");
      assert.equal(
        await page.locator(".voice").getAttribute("aria-pressed"),
        "false",
      );
      await page.locator(".voice").click();
      for (const id of [
        "about",
        "toolkit",
        "practice",
        "background",
        "contact",
        "top",
      ]) {
        await page
          .locator("#" + id)
          .evaluate((section) =>
            section.scrollIntoView({ behavior: "instant" }),
          );
        await page
          .locator('nav a[href="#' + id + '"][aria-current]')
          .waitFor({ state: "attached", timeout: 4000 });
        if (id === "top") break;
        await page.waitForFunction(
          (key) =>
            document.querySelector(".speech").textContent ===
            window.SITE_CONTENT.guide[key],
          id,
          { timeout: 3000 },
        );
        await page.waitForFunction(
          (key) =>
            !document.querySelector("audio").paused &&
            document
              .querySelector("audio")
              .currentSrc.endsWith("/" + key + ".mp3"),
          id,
          { timeout: 3000 },
        );
        if (id === "practice") {
          const stats = page.locator(".score-read");
          await page.waitForFunction(
            () =>
              document.querySelector(".score-read strong").textContent ===
              "800+",
          );
          await page.screenshot({
            path: "/tmp/preview-stats-" + width + ".png",
          });
          await page.getByRole("button", { name: "Peak ratings" }).click();
          assert.deepEqual(
            await page.locator(".score-read strong").allTextContents(),
            ["1901", "1462"],
          );
          await stats.last().focus();
          await page.waitForFunction(
            () =>
              document.querySelector(".guide").getBoundingClientRect().x >
              innerWidth / 2,
            null,
            { timeout: 3000 },
          );
          await stats.last().press("Enter");
          await page.waitForFunction(
            () =>
              document
                .querySelector("audio")
                .currentSrc.endsWith("answers/chef.mp3") &&
              !document.querySelector("audio").paused,
            null,
            { timeout: 3000 },
          );
          assert.match(await page.locator(".score-tip").textContent(), /1462/);
          await page.screenshot({
            path: "/tmp/preview-ratings-" + width + ".png",
          });
          await page.locator(".voice").click();
          await stats.first().click();
          assert(await page.locator("audio").evaluate((a) => a.paused));
          assert.match(await page.locator(".score-tip").textContent(), /1901/);
          await page.getByRole("button", { name: "Milestones" }).click();
          assert.deepEqual(
            await page.locator(".score-read strong").allTextContents(),
            ["800+", "2★"],
          );
          await page.locator(".voice").click();
        }
        const rect = await page.locator(".guide").boundingBox();
        assert(
          rect.x >= 0 &&
            rect.x + rect.width <= width &&
            rect.y >= 0 &&
            rect.y + rect.height <= 900,
          id,
        );
      }
      await page.locator(".guide:not(.docked)").waitFor();
      if (width === 1440) {
        const robot = await page.locator(".guide").boundingBox();
        const x = robot.x + robot.width / 2,
          y = robot.y + robot.height / 2;
        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(x - 110, y + 40, { steps: 5 });
        assert((await page.locator(".guide").boundingBox()).x < robot.x - 80);
        await page.mouse.up();
        await page.waitForFunction(
          () => !document.querySelector(".guide").classList.contains("held"),
          null,
          { timeout: 2000 },
        );
        assert.equal(await page.locator("#chat").isVisible(), false);
      }
      await page.locator("#follow").click();
      await page.locator("#tour").waitFor();
      assert.match(
        await page.locator(".tour-info strong").textContent(),
        /Welcome/,
      );
      await page.locator("#pause").click();
      assert.equal(await page.locator("#pause").textContent(), "Resume");
      await page.locator("#pause").click();
      if (width === 1440) {
        await page.waitForFunction(
          () => !document.querySelector("audio").paused,
          null,
          { timeout: 3000 },
        );
        await page
          .locator("audio")
          .evaluate((a) => (a.currentTime = a.duration - 0.15));
        await page.waitForFunction(
          () =>
            document
              .querySelector(".tour-info strong")
              .textContent.includes("ProofWork"),
          null,
          { timeout: 4000 },
        );
      } else await page.locator("#next-stop").click();
      await page.waitForSelector("article#proofwork", { timeout: 3500 });
      await page.locator("#tour-audio").click();
      await page.locator("#next-stop").click();
      await page.waitForSelector("article#devcollab");
      await page.locator("#next-stop").click();
      await page.waitForSelector("article#origin");
      await page.screenshot({ path: "/tmp/preview-flight-" + width + ".png" });
      await page.locator("#exit-tour").click();
      assert(await page.locator("#tour").isHidden());
      await page.locator(".guide.docked .byte").click();
      await page.locator("#question").fill("Take me to your skills");
      await page.locator("#question").press("Enter");
      await page.waitForURL((url) => url.hash === "#toolkit", {
        timeout: 4000,
      });
      assert.equal(new URL(page.url()).search, "?visit=direct");
      await page
        .locator('.guide[data-scene="toolkit"]')
        .waitFor({ state: "attached", timeout: 4000 });
      assert.equal(errors.length, 0, errors.join("\n"));
      console.log(width + "px OK");
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
