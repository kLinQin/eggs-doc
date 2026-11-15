import { defineConfig } from 'vitepress'

export default defineConfig({
  title: "Hotel Knowledge",
  description: "Hotel Knowledge Base",
  themeConfig: {
    nav: [
      { text: 'Home', link: '/' },
      { text: 'Guide', link: '/guide/restaurant' },
      { text: 'Menu', link: '/menu/food' }
    ],

    sidebar: [
      {
        text: 'Guide',
        items: [
          { text: 'Restaurant', link: '/guide/restaurant' },
          { text: 'Banquet', link: '/guide/banquet' },
          { text: 'Bar', link: '/guide/bar' }
        ]
      },
      {
        text: 'Referensi',
        items: [
          { text: 'Demo Markdown', link: '/demo' }
        ]
      },
      {
        text: 'Menu',
        items: [
          { text: 'Food', link: '/menu/food' },
          { text: 'Beverage', link: '/menu/beverage' },
          { text: 'Breakfast', link: '/menu/breakfast' },
          { text: 'Lunch', link: '/menu/lunch' },
          { text: 'Dinner', link: '/menu/dinner' }
        ]
      }
    ],

    socialLinks: [
      { icon: 'github', link: 'https://github.com/vuejs/vitepress' }
    ]
  }
})
