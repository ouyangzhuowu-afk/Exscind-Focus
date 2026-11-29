import { beforeEach, describe, expect, it, vi } from "vitest";
import { syncFeedFilter, syncSearchCardFilter } from "./feedFilter";

describe("smart feed and search card filtering", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  it("keeps followed Instagram posts, hides Sponsored/Suggested posts with media muted, and resets recycled nodes", () => {
    document.body.innerHTML = `
      <main role="main">
        <article id="followed">
          <div><a href="/alice/">alice</a><time datetime="2026-11-30T01:00:00Z"></time></div>
          <a href="/p/FOLLOW1/">post</a>
          <section>like</section>
          <div>This caption talks about sponsored gear</div>
        </article>
        <article id="ad">
          <div><a href="/brand/">brand</a><span>Sponsored</span></div>
          <a href="/reel/AD1/">reel</a>
          <video></video>
          <section>like</section>
        </article>
        <article id="suggested">
          <div><span>Suggested for you</span><a href="/stranger/">stranger</a></div>
          <a href="/p/SUG1/">post</a>
          <section>like</section>
        </article>
      </main>
    `;

    const adVideo = document.querySelector("#ad video") as HTMLVideoElement;
    adVideo.muted = false;
    const pauseSpy = vi.spyOn(adVideo, "pause").mockImplementation(() => {});
    Object.defineProperty(adVideo, "paused", { configurable: true, get: () => false });

    syncFeedFilter(document, "instagram", "instagram.home", true, true);

    const followed = document.getElementById("followed") as HTMLElement;
    const ad = document.getElementById("ad") as HTMLElement;
    const suggested = document.getElementById("suggested") as HTMLElement;

    expect(followed.getAttribute("data-exscind-feed-card")).toBe("keep");
    expect(ad.getAttribute("data-exscind-feed-card")).toBe("hide");
    expect(suggested.getAttribute("data-exscind-feed-card")).toBe("hide");
    expect(adVideo.muted).toBe(true);
    expect(pauseSpy).toHaveBeenCalledTimes(1);

    // Virtual scroll reuses the same <article> DOM node for a Suggested post
    followed.querySelector("a[href='/p/FOLLOW1/']")?.setAttribute("href", "/p/NEW_SUG/");
    const label = document.createElement("span");
    label.textContent = "为你推荐";
    followed.insertBefore(label, followed.querySelector("section"));

    syncFeedFilter(document, "instagram", "instagram.home", true, true);
    expect(followed.getAttribute("data-exscind-feed-card")).toBe("hide");
  });

  it("keeps LinkedIn 1st-degree posts (even when resharing a 3rd-party post) and hides Promoted/Suggested posts", () => {
    document.body.innerHTML = `
      <main data-testid="mainFeed">
        <div id="li-keep" componentkey="k1">
          <div>
            <a href="/in/friend/"><span aria-label="Friend Verified 1st">Friend</span></a>
          </div>
          <div class="feed-shared-update-v2__description">Resharing great notes</div>
          <div class="nested">
            <a href="/in/other/"><span aria-label="Other Author 3rd+">Other</span></a>
            <button aria-label="Follow Other Author">Follow</button>
          </div>
          <svg id="thumbs-up-outline-small"></svg>
        </div>
        <div id="li-ad" componentkey="k2">
          <div>
            <a href="/company/acme/"><span aria-label="Acme Corp">Acme</span></a>
            <span>Promoted</span>
          </div>
          <div class="feed-shared-update-v2__description">Buy now</div>
          <svg id="thumbs-up-outline-small"></svg>
        </div>
        <div id="li-sug" componentkey="k3">
          <div>
            <a href="/in/stranger/"><span aria-label="Stranger 3rd+">Stranger</span></a>
            <button aria-label="Follow Stranger">Follow</button>
          </div>
          <div class="feed-shared-update-v2__description">Hot take</div>
          <svg id="thumbs-up-outline-small"></svg>
        </div>
      </main>
    `;

    syncFeedFilter(document, "linkedin", "linkedin.home", true, true);

    expect(document.getElementById("li-keep")?.getAttribute("data-exscind-feed-card")).toBe("keep");
    expect(document.getElementById("li-ad")?.getAttribute("data-exscind-feed-card")).toBe("hide");
    expect(document.getElementById("li-sug")?.getAttribute("data-exscind-feed-card")).toBe("hide");

    syncFeedFilter(document, "linkedin", "linkedin.home", false, true);
    expect(document.getElementById("li-keep")?.hasAttribute("data-exscind-feed-card")).toBe(false);
  });

  it("filters off-topic Bilibili and YouTube search cards and trending items using guarded excludes", () => {
    document.body.innerHTML = `
      <div class="suggest-panel">
        <a class="trending-item" id="hot-gossip">娱乐圈明星八卦</a>
        <a class="trending-item" id="hot-sql">MySQL 事务隔离</a>
      </div>
      <div class="bili-video-card" id="bili-gossip">明星八卦吃瓜合集</div>
      <div class="bili-video-card" id="bili-study">PostgreSQL 索引调优实战</div>
    `;

    syncSearchCardFilter(document, "bilibili", "bilibili.search", true, ["八卦", "娱乐圈"]);
    expect((document.getElementById("hot-gossip") as HTMLElement).style.display).toBe("none");
    expect((document.getElementById("bili-gossip") as HTMLElement).style.display).toBe("none");
    expect((document.getElementById("hot-sql") as HTMLElement).style.display).toBe("");
    expect((document.getElementById("bili-study") as HTMLElement).style.display).toBe("");

    // Turning off or clearing restores cleanly
    syncSearchCardFilter(document, "bilibili", "bilibili.search", true, []);
    expect((document.getElementById("bili-gossip") as HTMLElement).style.display).toBe("");
  });
});
