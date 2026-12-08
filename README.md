# Rails + Vue SSR example

This example shows:

* Vue components in `app/javascript`, rendered on the server for Rails views.
* A small Ruby helper that renders one component or a batch.
* Rendered HTML that you can cache in Rails.

Stack: Rails 8.1, Ruby 4.0, Vue 3.5, Vite 8 (builds the SSR server).

## Run the example

```
bin/setup
```

`bin/setup` installs the gems and node packages, prepares the database, and starts `bin/dev`.
`bin/dev` starts Rails on port 3000 and the SSR server on port 3030.
Then go to [localhost:3000](http://localhost:3000).

## How it works

1. A view calls a helper in `app/helpers/vue_ssr_helper.rb`.
2. The helper sends the component name and its props to `POST /batch` on the SSR server.
3. The SSR server (`ssr-server/src/server.js`) renders each component with Vue's `renderToString`.
4. The helper puts the returned HTML in the page.

The SSR server has no browser code.
The page is static HTML. Vue does not run in the browser.

In development, `yarn dev` rebuilds the server when a file changes, then restarts it.
For production, run `yarn build`, then `NODE_ENV=production yarn start`.

## Add a component

1. Put the `.vue` file in `app/javascript/src/components/`.
2. Import it in `ssr-server/src/server.js`.
3. Add it to the `components` map in that file.

The `Components/` import prefix points to `app/javascript/src/components/` (see `ssr-server/vite.config.js`).

## History: hypernova

This example first used [hypernova](https://github.com/airbnb/hypernova) from Airbnb.
Airbnb archived hypernova in 2023, and npm marks it as no longer supported.
Its Vue adapter, `hypernova-vue`, supports only Vue 2, which reached end of life on 2023-12-31.

The SSR server now has about 60 lines and depends only on Vue.
It keeps hypernova's `/batch` request and response format, so the Ruby helper did not change.

The Ruby helper does not use `hypernova-ruby`.
`hypernova-ruby` writes to `document.body`, so a cached result contains `__hypernova_render_token[0]__`.
[See this issue](https://github.com/airbnb/hypernova-ruby/issues/15).

## Other options

* [Inertia Rails](https://inertia-rails.dev/guide/server-side-rendering) with Vite: the most common Rails + Vue setup with SSR today. The pages render on the server and then become interactive in the browser.
* [Vite Ruby](https://vite-ruby.netlify.app/): add it if you want these components to also run in the browser.
