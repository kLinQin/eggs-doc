# Markdown Extension Examples

This page demonstrates some of the built-in markdown extensions provided by VitePress.

## Syntax Highlighting

VitePress provides Syntax Highlighting powered by [Shiki](https://github.com/shikijs/shiki), with additional features like line-highlighting:

**Input**

````md
```js{4}
export default {
  data () {
    return {
      msg: 'Highlighted!'
    }
  }
}
```
````

**Output**

```js{4}
export default {
  data () {
    return {
      msg: 'Highlighted!'
    }
  }
}
```

## Custom Containers

GitHub-style callouts render the same in VitePress and Obsidian.

**Input**

```md
> [!NOTE]
> This is an info box.

> [!TIP]
> This is a tip.

> [!WARNING]
> This is a warning.

> [!CAUTION]
> This is a dangerous warning.
```

**Output**

> [!NOTE]
> This is an info box.

> [!TIP]
> This is a tip.

> [!WARNING]
> This is a warning.

> [!CAUTION]
> This is a dangerous warning.

**Collapsible block (accordion)**

**Input**

```html
> [!note]- Details
> 
> <p>This is a details block.</p>

```

**Output**

> [!note]- Details
> 
> <p>This is a details block.</p>

## More

Check out the documentation for the [full list of markdown extensions](https://vitepress.dev/guide/markdown).
