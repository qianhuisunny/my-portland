// Production emits the identical directory in web/build-districts.mjs.
export default {
  plugins: [
    {
      name: 'walk-directory',
      configureServer(server) {
        server.middlewares.use('/web/places.json', async (_req, res, next) => {
          try {
            const { directory } = await server.ssrLoadModule('/tools/walk-places.mjs')
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify(directory))
          } catch (err) {
            next(err)
          }
        })
      },
    },
  ],
}
