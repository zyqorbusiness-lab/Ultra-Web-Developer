# Contact page (template)

> **Template — not legal advice. Check the law where the site operates and where its visitors live.** This is an original, generic starting point
> written for client website projects. Replace every `[BRACKET]`
> placeholder with the project's real details and delete anything that does not
> apply. A contact page that promises a reply nobody sends is worse than no
> form at all: only publish channels that are actually monitored. Companion
> templates: [privacy-template.md](privacy-template.md),
> [terms-template.md](terms-template.md). Where this page sits in the build:
> [../../skills/build-spec-and-storyboard/PRE-BUILD-MAP.md](../../skills/build-spec-and-storyboard/PRE-BUILD-MAP.md).

## Page copy (replace the brackets)

# Contact [BUSINESS OR PERSON NAME]

[One honest line about what this page is for, e.g. "Questions about an order,
a booking, or working with us — write to us here."]

- **Email:** [CONTACT EMAIL]
- **Phone:** [PHONE NUMBER, WITH HOURS IF APPLICABLE, e.g. "Mon-Fri, 9:00-17:00 [TIMEZONE]"]
- **Address:** [STREET ADDRESS, CITY, POSTCODE, COUNTRY — or "Online only; no public premises"]
- **Response time:** [e.g. "We reply within [2 BUSINESS DAYS]. For urgent matters about an existing order, [FASTER ROUTE]."]

[Optional, only if true: "For press / wholesale / support, use [DEDICATED EMAIL]."]

## Contact form (delete if the site has no form)

Fields (ask only for what is needed to reply):

| Field | Required? | Notes |
|---|---|---|
| Your name | yes | plain text |
| Email address | yes | validated; this is where the reply goes |
| Subject | no | short text or a small set of choices |
| Message | yes | textarea; generous length limit, stated on the page |
| [Order / booking reference] | no | only if the site takes orders or bookings |

Form behaviour to build and test (every state designed, per the tier gates):

- **Empty state:** labels visible, required fields marked in words (not colour alone).
- **Error state:** each problem described in text next to its field, focus moves to the first problem, entered text is kept.
- **Sending state:** button shows progress and cannot be double-submitted.
- **Sent state:** a clear confirmation in words ("Message sent. We reply within [RESPONSE TIME]."), not only a colour change.
- **Failure state:** if sending fails, say so plainly and show the email address as a fallback.
- **Spam protection:** [METHOD, e.g. honeypot field / provider challenge] that does not block keyboard or screen-reader users.
- **Privacy line under the form:** "We use these details only to reply to you. See our [privacy policy](privacy-template.md)." — and the privacy policy must actually say that.

## Accessibility and practical notes

- Every field has a real `<label>`; errors are text, never colour alone.
- The form works by keyboard alone, with a visible focus ring (accent token).
- Touch targets at least 44px; the form is usable at 360px wide without horizontal scrolling.
- Do not publish a personal home address or personal phone number unless the owner has explicitly agreed in writing.
- [If a map is embedded: it must not be the only way to find the address; the address stays as selectable text, and the map loads only after the visitor asks (privacy + weight).]

## Before publishing (checklist)

- [ ] Every bracket replaced; no placeholder text left
- [ ] Email address tested end to end (send a real message, receive the reply)
- [ ] Response-time promise matches who actually monitors the inbox
- [ ] Privacy policy covers exactly what the form collects
- [ ] Form states tested: empty, error, sending, sent, failure
