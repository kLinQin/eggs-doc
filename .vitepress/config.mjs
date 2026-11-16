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
      { text: 'Food and Beverages', link: '/menu/food/appetizer' }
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
              { text: 'Appetizer', link: '/menu/food/appetizer' },
              { text: 'Soup', link: '/menu/food/soup' },
              { text: 'Main Course', link: '/menu/food/main-course' },
              { text: 'Dessert', link: '/menu/food/dessert' }
            ]
          },
          {
            text: 'Beverage',
            collapsed: false,
            items: [
              { text: 'Wine', link: '/menu/beverage/wine' },
              { text: 'Spirits', link: '/menu/beverage/spirits' },
              { text: 'Beer & Cider', link: '/menu/beverage/beer' },
              { text: 'Non-Alcohol', link: '/menu/beverage/non-alcohol' }
            ]
          },
          {
            text: 'Meals',
            collapsed: false,
            items: [
              { text: 'Breakfast', link: '/menu/meals/breakfast' },
              { text: 'Lunch', link: '/menu/meals/lunch' },
              { text: 'Dinner', link: '/menu/meals/dinner' }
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
