/**
 * Returns a time-appropriate greeting based on the visitor's current system clock.
 * Update DEVELOPER_QUOTE below when you are ready to add your custom quote.
 */
export const DEVELOPER_QUOTE = "// Developer quote — add your quote here";

export function getTimeBasedGreeting(date = new Date()) {
  const hour = date.getHours();

  if (hour >= 5 && hour < 12) {
    return {
      greeting: "Good Morning",
      period: "morning",
      quote: DEVELOPER_QUOTE,
    };
  }

  if (hour >= 12 && hour < 17) {
    return {
      greeting: "Good Afternoon",
      period: "afternoon",
      quote: DEVELOPER_QUOTE,
    };
  }

  if (hour >= 17 && hour < 21) {
    return {
      greeting: "Good Evening",
      period: "evening",
      quote: DEVELOPER_QUOTE,
    };
  }

  return {
    greeting: "Good Night",
    period: "night",
    quote: DEVELOPER_QUOTE,
  };
}
