window.BUSINESS_CONFIG = {
  timezone: "Pacific/Honolulu",
  phone: "(808) 965-6644",
  email: "info@koaslounge.com",
  address: {
    line1: "15-2929 Pahoa Village Rd",
    line2: "Pāhoa, HI 96778"
  },

  // Regular weekly hours, grouped by opening day. Closing times above 24:00 are next-day times.
  hours: [
    { days: [0], label: "Sunday", open: null, close: null, display: "Closed" },
    { days: [1, 2, 3, 4], label: "Monday–Thursday", open: "17:00", close: "22:00", display: "5 PM – 10 PM" },
    { days: [5, 6], label: "Friday–Saturday", open: "17:00", close: "25:30", display: "5 PM – 1:30 AM" }
  ],

  recurringHours: []
};
