(function () {
  "use strict";

  window.KOA_PROMOTIONS = {
    heading: {
      eyebrow: "Weekly favorites at Koa's",
      title: "More reasons to meet at Koa's.",
      copy: "Make Tuesday your midweek meet-up, then discover the rotating live music and DJ lineup at Koa's After Dark."
    },
    items: [
      {
        id: "latin-tuesdays",
        active: true,
        status: "Every Tuesday",
        statusTone: "live",
        eyebrow: "Lotería + Latin Music",
        title: "Make Tuesday a Koa’s night.",
        description: "Bring your friends for Lotería (Mexican bingo), then enjoy Latin music and good company. New to Lotería? We’ll show you how to play.",
        meta: ["Lotería: 5:30–7 PM", "Latin music: 6–9 PM"],
        ctaLabel: "Explore the Weekly Lineup",
        href: "/#weekly-entertainment",
        theme: "latin",
        imageKey: "galleryTwo"
      },
      {
        id: "after-dark",
        active: true,
        status: "Friday + Saturday",
        statusTone: "live",
        eyebrow: "Koa's After Dark",
        title: "The lights go low. The energy goes up.",
        description: "DJs, live performers, crafted cocktails, and the weekend identity people learn to plan around.",
        meta: ["Nightlife", "Music", "Late-night energy"],
        ctaLabel: "Enter After Dark",
        href: "/after-dark.html",
        theme: "night",
        imageKey: "promoAfterDark"
      }
    ],
    hashtag: {
      eyebrow: "The phrase for a Koa's night",
      title: "Great nights deserve a meeting place.",
      tag: "#MeetMeAtKoas",
      copy: "Use it on the group chat, the flyer, the photo, and the post. The goal is simple: when people make plans, Koa's is already part of the thought."
    }
  };
})();
