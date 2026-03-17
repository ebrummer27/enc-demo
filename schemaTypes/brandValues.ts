import { defineArrayMember, defineField, defineType } from "sanity";

export const brandValuesType = defineType({
  name: "brandValues",
  title: "Brand Values",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      description: "Internal title for this brand values document.",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "image",
      title: "Image",
      type: "image",
      description: "Displayed in the right column of the Brand Values section.",
      options: { hotspot: true },
    }),
    defineField({
      name: "tabs",
      title: "Tabs",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "tab",
          title: "Tab",
          fields: [
            defineField({
              name: "tabLabel",
              title: "Tab Label",
              type: "string",
              description: 'Displayed as the clickable tab name, e.g. "mission".',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "tabContent",
              title: "Tab Content",
              type: "array",
              of: [
                defineArrayMember({
                  type: "block",
                  styles: [
                    { title: "Normal", value: "normal" },
                    { title: "H2", value: "h2" },
                    { title: "H3", value: "h3" },
                  ],
                  marks: {
                    decorators: [
                      { title: "Strong", value: "strong" },
                      { title: "Emphasis", value: "em" },
                    ],
                  },
                }),
              ],
              description: "Rich text content shown when this tab is active.",
            }),
          ],
          preview: {
            select: { title: "tabLabel" },
          },
        }),
      ],
    }),
  ],
});
