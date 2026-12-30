// Keystatic CMS: the admin screen at /keystatic where company staff manage site content.
// Content is saved as JSON files under content/ (and photos under public/images/) in this repo.
// In production, saves go through Keystatic Cloud (email login) and commit to `main`, which
// redeploys the site on Vercel. In development, saves write straight to the local files.
//
// Setup: see CONTENT.md.
import { collection, config, fields, singleton } from "@keystatic/core";

/** Keystatic Cloud project, "team-name/project-name". Set in Vercel + .env.local (see CONTENT.md). */
const cloudProject = process.env.NEXT_PUBLIC_KEYSTATIC_CLOUD_PROJECT;

const photoHelp =
  "Use a sharp landscape photo, at least 1920 px wide (JPG or WebP). The site crops it to fit.";
const altHelp =
  "Describe what the photo shows for people who can't see it, e.g. \"Prayer flags on a ridge below a snowy peak\".";

/** Repeatable photo + description, stored next to the trip's main photo. */
const tripPhotos = (label: string, description: string, max: number) =>
  fields.array(
    fields.object({
      image: fields.image({
        label: "Photo",
        directory: "public/images/trips",
        publicPath: "/images/trips/",
        validation: { isRequired: true },
      }),
      alt: fields.text({ label: "Photo description (alt text)", description: altHelp, validation: { isRequired: true } }),
    }),
    { label, description, itemLabel: (p) => p.fields.alt.value || "Photo", validation: { length: { max } } },
  );

const optionalText = (label: string, description?: string) => fields.text({ label, description });

export default config({
  storage: cloudProject ? { kind: "cloud" } : { kind: "local" },
  ...(cloudProject ? { cloud: { project: cloudProject } } : {}),

  ui: {
    brand: { name: "Himalayan Discovery Trek" },
    navigation: {
      Trips: ["trips"],
      Places: ["regions", "destinations"],
      Site: ["homepage", "company"],
    },
  },

  collections: {
    trips: collection({
      label: "Trips",
      path: "content/trips/*",
      format: { data: "json" },
      slugField: "name",
      columns: ["status", "region", "durationDays"],
      schema: {
        name: fields.slug({
          name: { label: "Trip name", validation: { isRequired: true } },
          slug: {
            label: "Web address",
            description: "Used in the page URL (/trips/…). Changing it breaks existing links to this trip.",
          },
        }),
        status: fields.select({
          label: "Status",
          description: "Drafts are saved but not shown on the website.",
          options: [
            { label: "Published", value: "published" },
            { label: "Draft", value: "draft" },
          ],
          defaultValue: "draft",
        }),
        region: fields.relationship({
          label: "Region",
          collection: "regions",
          validation: { isRequired: true },
        }),
        sortOrder: fields.integer({
          label: "Sort order",
          description: "Lower numbers appear first in lists (e.g. 10, 20, 30).",
          defaultValue: 100,
          validation: { isRequired: true },
        }),
        durationDays: fields.integer({
          label: "Duration (days)",
          validation: { isRequired: true, min: 1, max: 60 },
        }),
        difficulty: fields.select({
          label: "Difficulty",
          options: [
            { label: "Easy", value: "Easy" },
            { label: "Moderate", value: "Moderate" },
            { label: "Challenging", value: "Challenging" },
            { label: "Strenuous", value: "Strenuous" },
          ],
          defaultValue: "Moderate",
        }),
        offerPrice: fields.integer({
          label: "Offer price (USD per person)",
          description: "The \"from\" price shown on cards and the booking box.",
          validation: { isRequired: true, min: 1 },
        }),
        regularPrice: fields.integer({
          label: "Regular price (USD per person)",
          description: "Shown struck through. The \"Save $X\" badge is worked out automatically.",
          validation: { isRequired: true, min: 1 },
        }),
        groupTiers: fields.array(
          fields.object({
            pax: fields.text({
              label: "Group size",
              description: "e.g. 1, 2-4, 5-9",
              validation: { isRequired: true },
            }),
            pricePerPerson: fields.integer({
              label: "Price per person (USD)",
              description: "Leave empty to hide this group size.",
            }),
          }),
          {
            label: "Group pricing",
            itemLabel: (p) => `${p.fields.pax.value || "?"} people`,
          },
        ),
        maxAltitudeMeters: fields.integer({
          label: "Max altitude (m)",
          validation: { isRequired: true, min: 0, max: 9000 },
        }),
        maxAltitudeFeet: fields.integer({
          label: "Max altitude (ft)",
          description: "Leave empty to calculate it from metres.",
        }),
        maxAltitudeLocation: fields.text({
          label: "Highest point",
          description: "e.g. Kala Patthar",
          validation: { isRequired: true },
        }),
        groupSize: fields.text({ label: "Group size", description: "e.g. 1-16", validation: { isRequired: true } }),
        bestSeason: fields.array(fields.text({ label: "Season", description: "e.g. Mar-May" }), {
          label: "Best seasons",
          itemLabel: (p) => p.value,
        }),
        startPoint: fields.text({ label: "Start point", validation: { isRequired: true } }),
        endPoint: fields.text({ label: "End point", validation: { isRequired: true } }),
        accommodation: fields.text({ label: "Accommodation", validation: { isRequired: true } }),
        meals: fields.text({ label: "Meals", validation: { isRequired: true } }),
        transport: fields.text({ label: "Transport", validation: { isRequired: true } }),
        dailyWalking: optionalText("Daily walking", "Optional, e.g. 5-7 hrs. Hidden when empty."),
        distance: optionalText("Total distance", "Optional, e.g. 160-230 km. Hidden when empty."),
        connectivity: optionalText("Connectivity", "Optional: Wi-Fi / phone signal on the trek."),
        overview: fields.text({ label: "Overview", multiline: true, validation: { isRequired: true } }),
        highlights: fields.array(fields.text({ label: "Highlight" }), {
          label: "Highlights",
          itemLabel: (p) => p.value,
        }),
        itinerary: fields.array(
          fields.object({
            day: fields.integer({ label: "Day number", validation: { isRequired: true, min: 1 } }),
            title: fields.text({ label: "Title", validation: { isRequired: true } }),
            altitude: optionalText("Altitude (as shown)", "Optional, e.g. 3,440 m or 5,140 m (Gorak Shep)."),
            altitudeMeters: fields.integer({
              label: "Altitude in metres (for the chart)",
              description: "Optional number only, e.g. 3440. Days without it are left off the altitude chart.",
            }),
            duration: optionalText("Walking/driving time", "Optional, e.g. 5-6 hrs."),
            description: fields.text({ label: "Description", multiline: true, validation: { isRequired: true } }),
            photos: tripPhotos("Photos (optional)", "Up to 3 photos of this day, shown under its description.", 3),
          }),
          {
            label: "Itinerary (day by day)",
            itemLabel: (p) => `Day ${p.fields.day.value ?? "?"}: ${p.fields.title.value}`,
          },
        ),
        includes: fields.array(fields.text({ label: "Included item" }), {
          label: "What's included",
          itemLabel: (p) => p.value,
        }),
        excludes: fields.array(fields.text({ label: "Excluded item" }), {
          label: "What's not included",
          itemLabel: (p) => p.value,
        }),
        permits: fields.array(fields.text({ label: "Permit" }), { label: "Permits", itemLabel: (p) => p.value }),
        acclimatization: fields.text({ label: "Acclimatization", multiline: true, validation: { isRequired: true } }),
        faqs: fields.array(
          fields.object({
            question: fields.text({ label: "Question", validation: { isRequired: true } }),
            answer: fields.text({ label: "Answer", multiline: true, validation: { isRequired: true } }),
          }),
          { label: "FAQs", itemLabel: (p) => p.fields.question.value },
        ),
        heroImage: fields.image({
          label: "Main photo",
          description: photoHelp,
          directory: "public/images/trips",
          publicPath: "/images/trips/",
          validation: { isRequired: true },
        }),
        gallery: tripPhotos(
          "Gallery photos (optional)",
          "Up to 4 photos shown around the main photo at the top of the trip page.",
          4,
        ),
        cardImage: fields.image({
          label: "Card photo (optional)",
          description: "Portrait photo for trip cards. Leave empty to use the main photo.",
          directory: "public/images/trips",
          publicPath: "/images/trips/",
        }),
        imageAlt: fields.text({ label: "Photo description (alt text)", description: altHelp, validation: { isRequired: true } }),
        internalNotes: fields.text({
          label: "Internal notes",
          description: "For staff only. Never shown on the website.",
          multiline: true,
        }),
      },
    }),

    regions: collection({
      label: "Regions",
      path: "content/regions/*",
      format: { data: "json" },
      slugField: "name",
      columns: ["destination", "sortOrder"],
      schema: {
        name: fields.slug({
          name: { label: "Region name", description: "e.g. Everest", validation: { isRequired: true } },
          slug: { label: "Web address", description: "Changing it breaks existing links to this region." },
        }),
        destination: fields.relationship({ label: "Country / destination", collection: "destinations", validation: { isRequired: true } }),
        sortOrder: fields.integer({ label: "Sort order", defaultValue: 100, validation: { isRequired: true } }),
        headline: optionalText("Headline", "Short title, e.g. \"Stand in the Shadow of Giants\". Optional."),
        description: fields.text({
          label: "Description",
          multiline: true,
          description: "Optional. Region pages use the first sentence; the homepage shows it all.",
        }),
        heroImage: fields.image({
          label: "Main photo",
          description: photoHelp,
          directory: "public/images/regions",
          publicPath: "/images/regions/",
          validation: { isRequired: true },
        }),
        cardImage: fields.image({
          label: "Card photo (optional)",
          description: "Portrait photo for region cards. Leave empty to use the main photo.",
          directory: "public/images/regions",
          publicPath: "/images/regions/",
        }),
        imageAlt: fields.text({ label: "Photo description (alt text)", description: altHelp, validation: { isRequired: true } }),
        featureImage: fields.image({
          label: "Homepage photo (optional)",
          description: "Used when this region is a homepage Featured Trek. Leave empty to use the card photo.",
          directory: "public/images/regions",
          publicPath: "/images/regions/",
        }),
        featureImageAlt: optionalText("Homepage photo description (alt text)"),
      },
    }),

    destinations: collection({
      label: "Destinations (countries)",
      path: "content/destinations/*",
      format: { data: "json" },
      slugField: "name",
      schema: {
        name: fields.slug({
          name: { label: "Name", description: "e.g. Nepal", validation: { isRequired: true } },
          slug: { label: "Web address", description: "Changing it breaks existing links." },
        }),
        sortOrder: fields.integer({ label: "Sort order", defaultValue: 100, validation: { isRequired: true } }),
        intro: optionalText("Intro line", "Optional. Leave empty to show trip counts and durations automatically."),
        heroImage: fields.image({
          label: "Main photo",
          description: photoHelp,
          directory: "public/images/destinations",
          publicPath: "/images/destinations/",
          validation: { isRequired: true },
        }),
        imageAlt: fields.text({ label: "Photo description (alt text)", description: altHelp, validation: { isRequired: true } }),
      },
    }),
  },

  singletons: {
    company: singleton({
      label: "Company info & policies",
      path: "content/company",
      format: { data: "json" },
      schema: {
        name: fields.text({ label: "Company name", validation: { isRequired: true } }),
        tagline: optionalText("Tagline"),
        location: fields.text({ label: "Office location", validation: { isRequired: true } }),
        phone: optionalText("Phone", "e.g. +977-9863382935"),
        whatsapp: optionalText("WhatsApp number", "Enquiries and bookings are sent here."),
        email: optionalText("Email", "Leave empty to hide email everywhere."),
        tripadvisorRating: fields.number({
          label: "Tripadvisor rating (fallback)",
          description: "Shown only when live Tripadvisor data isn't available.",
          validation: { min: 0, max: 5 },
        }),
        tripadvisorReviews: fields.integer({ label: "Tripadvisor review count (fallback)" }),
        bookingPolicy: fields.array(fields.text({ label: "Policy point" }), {
          label: "Booking policy points",
          itemLabel: (p) => p.value,
        }),
        facebook: optionalText("Facebook page URL"),
        x: optionalText("X (Twitter) profile URL"),
        instagram: optionalText("Instagram profile URL"),
        youtube: optionalText("YouTube channel URL"),
      },
    }),

    homepage: singleton({
      label: "Homepage",
      path: "content/homepage",
      format: { data: "json" },
      schema: {
        heroEyebrow: fields.text({ label: "Hero: small label" }),
        heroTitle: fields.text({ label: "Hero: title", description: "e.g. Discover the" }),
        heroHighlight: fields.text({ label: "Hero: highlighted word", description: "Shown in saffron after the title, e.g. Himalayas" }),
        heroIntro: fields.text({ label: "Hero: intro", multiline: true }),
        heroButton: fields.text({ label: "Hero: button label" }),

        popularEyebrow: fields.text({ label: "Trip slider: small label" }),
        popularTitle: fields.text({ label: "Trip slider: title" }),
        popularTrips: fields.multiRelationship({
          label: "Trip slider: trips",
          description: "Pick trips in the order to show. Leave empty to show every published trip.",
          collection: "trips",
        }),

        journeyEyebrow: fields.text({ label: "Story section: small label" }),
        journeyTitle: fields.text({ label: "Story section: title", multiline: true, description: "Line breaks are kept." }),
        journeyText: fields.text({ label: "Story section: text", multiline: true }),

        featuredEyebrow: fields.text({ label: "Featured regions: small label" }),
        featuredRegions: fields.multiRelationship({
          label: "Featured regions",
          description: "Regions shown as large photo rows, in this order. Uses each region's headline, description and photos.",
          collection: "regions",
        }),
        featuredTrip: fields.relationship({
          label: "Featured trip banner",
          description: "One trip shown in the large photo banner. Leave empty to hide the banner.",
          collection: "trips",
        }),

        ctaEyebrow: fields.text({ label: "Call to action: small label" }),
        ctaTitle: fields.text({ label: "Call to action: title" }),
        ctaText: fields.text({ label: "Call to action: text", multiline: true }),
        ctaButton: fields.text({ label: "Call to action: button label" }),
      },
    }),
  },
});
