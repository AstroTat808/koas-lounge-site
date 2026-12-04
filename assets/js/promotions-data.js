(function () {
  "use strict";

  window.KOA_PROMOTIONS = {
    heading: {
      eyebrow: "Weekly favorites at Koa's",
      title: "More reasons to meet at Koa's.",
      copy: "Start the week with Monday line dancing, enjoy Tuesday Lotería and Latin music, Wednesday pool and happy hour, and discover the rotating weekend lineup."
    },
    items: [
      {
        id: "line-dancing-mondays",
        active: true,
        status: "Every Monday",
        statusTone: "live",
        eyebrow: "Line Dancing",
        title: "Find your rhythm at Koa’s.",
        description: "Kick off the week with line dancing, music, movement, and good company. Bring your friends and make Monday a Koa’s night.",
        meta: ["Doors open at 5 PM", "Check calendar for dance times"],
        ctaLabel: "See Monday’s Lineup",
        href: "/#line-dancing-mondays",
        theme: "dance",
        imageKey: "promoMondayDance"
      },
      {
        id: "latin-tuesdays",
        active: true,
        status: "Every Tuesday",
        statusTone: "live",
        eyebrow: "Lotería + Latin Music",
        title: "Make Tuesday a Koa’s night.",
        description: "Bring your friends for Lotería (Mexican bingo), Latin music, and good company. New to Lotería? We’ll show you how to play.",
        meta: ["Lotería: 5:30–7 PM", "Latin music: 6–9 PM"],
        ctaLabel: "Explore the Weekly Lineup",
        href: "/#weekly-entertainment",
        theme: "latin",
        imageKey: "galleryTwo"
      },
      {
        id: "wednesday-at-koas",
        active: true,
        status: "Every Wednesday",
        statusTone: "live",
        eyebrow: "Happy Hour + Pool",
        title: "Wednesdays at Koa’s.",
        description: "All-day happy hour, free casual pool, and a weekly pool tournament. Come for the specials, stay for the competition.",
        meta: ["Happy hour: 5–10 PM", "Free pool", "$10 tournament entry"],
        ctaLabel: "See Wednesday's Lineup",
        href: "/#wednesday-at-koas",
        theme: "pool",
        imageKey: "promoWednesdayPool"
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
