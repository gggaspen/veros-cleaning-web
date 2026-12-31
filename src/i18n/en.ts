// Messages the visitor sends to the business, already written for them (plan §5.4).
import { business } from "../config/business";

/** What the page is about. Service and area pages pass it to BaseLayout. */
export interface QuoteTopic {
  /** As in the page's title: "Deep Cleaning". */
  service?: string | undefined;
  /** "Surrey". */
  area?: string | undefined;
}

const subjectOf = ({ service = "house cleaning", area }: QuoteTopic) =>
  area ? `${service} in ${area}` : service;

/** Body of the SMS and WhatsApp messages. Without an area, it ends where the visitor types it. */
export function quoteMessage(topic: QuoteTopic = {}): string {
  const request = `Hi ${business.name}! I'd like a quote for ${subjectOf(topic)}.`;
  return topic.area ? request : `${request} My area is: `;
}

export function quoteEmailSubject(topic: QuoteTopic = {}): string {
  return `Quote request: ${subjectOf(topic)}`;
}
