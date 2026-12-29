// The one list of features. The popup draws its rows from it and the content
// script turns it into page state. Each id must have matching rules in hide.css.
globalThis.YT_TOGGLE = {
  defaults: {
    enabled: true, // master switch
    playables: true, // the reason this exists, so it is the only one on by default
    shorts: false,
    promos: false,
    recommendations: false,
    comments: false,
    chat: false,
  },
  features: [
    { id: "playables", title: "Playables", detail: "Mini games on home and sidebar" },
    { id: "shorts", title: "Shorts", detail: "Shelves, search results, sidebar" },
    { id: "promos", title: "Ads and promos", detail: "Ad cards, banners, surveys" },
    { id: "recommendations", title: "Recommendations", detail: "Up next and end screens" },
    { id: "comments", title: "Comments", detail: "Below videos" },
    { id: "chat", title: "Live chat", detail: "Beside streams and premieres" },
  ],
};
