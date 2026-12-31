// The email address never appears in the HTML (threat T7): scrapers read pages without running
// them. The build writes its two halves backwards, and EmailLink.astro joins them on click.

export interface HiddenEmail {
  user: string;
  domain: string;
}

const reverse = (text: string) => [...text].reverse().join("");

export function hideEmail(address: string): HiddenEmail {
  const [user, domain, ...rest] = address.split("@");
  // Fails the build: nobody would notice a broken address until a client complains.
  if (!user || !domain || rest.length > 0 || /[\s?&%]/.test(address))
    throw new Error("Not a plain email address (business.email)");
  return { user: reverse(user), domain: reverse(domain) };
}

export function showEmail({ user, domain }: HiddenEmail): string {
  return `${reverse(user)}@${reverse(domain)}`;
}
