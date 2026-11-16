import { defineConfig } from 'vitepress'
import markdownSteps from 'markdown-it-steps'

export default defineConfig({
  head: [['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }]],
  markdown: {
    config: (md) => {
      md.use(markdownSteps)
    }
  },
  
  title: "Hotel Knowledge",
  description: "Hotel Knowledge Base",
  themeConfig: {
    nav: [
      { text: 'Home', link: '/' },
      { text: 'Section', link: '/section/restaurant/overview' },
      { text: 'Food and Beverages', link: '/fb/food/appetizer' }
    ],
    sidebar: [
      {
        text: 'Section',
        items: [
          {
            text: 'Restaurant',
            collapsed: false,
            items: [
              { text: 'Overview', link: '/section/restaurant/overview' },
              { text: 'Operations', link: '/section/restaurant/operations' }
            ]
          },
          {
            text: 'Banquet',
            collapsed: false,
            items: [
              { text: 'Overview', link: '/section/banquet/overview' },
              { text: 'Operations', link: '/section/banquet/operations' }
            ]
          },
          {
            text: 'Bar',
            collapsed: false,
            items: [
              { text: 'Overview', link: '/section/bar/overview' },
              { text: 'Operations', link: '/section/bar/operations' }
            ]
          }
        ]
      },
      {
        text: 'Food and Beverages',
        items: [
          {
            text: 'Food',
            collapsed: false,
            items: [
              { text: 'Appetizer', link: '/fb/food/appetizer' },
              { text: 'Soup', link: '/fb/food/soup' },
              { text: 'Main Course', link: '/fb/food/main-course' },
              { text: 'Dessert', link: '/fb/food/dessert' }
            ]
          },
          {
            text: 'Beverage',
            collapsed: false,
            items: [
              { text: 'Wine', link: '/fb/beverage/wine' },
              { text: 'Spirits', link: '/fb/beverage/spirits' },
              { text: 'Beer & Cider', link: '/fb/beverage/beer' },
              { text: 'Non-Alcohol', link: '/fb/beverage/non-alcohol' }
            ]
          },
          {
            text: 'Meals',
            collapsed: false,
            items: [
              { text: 'Breakfast', link: '/fb/meals/breakfast' },
              { text: 'Lunch', link: '/fb/meals/lunch' },
              { text: 'Dinner', link: '/fb/meals/dinner' }
            ]
          }
        ]
      }
    ],
    socialLinks: [
      { icon: 'github', link: 'https://github.com/kLinQin/eggs-doc' }
    ]
  }
})
