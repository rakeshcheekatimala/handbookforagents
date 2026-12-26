// A fresh WebKit process on a headless runner can expose the DOM before its
// renderer starts delivering frames. Check that separately from click latency.
export async function ready(page) {
  await page.waitForSelector('[data-ready=true]')
  await page.waitForFunction(
    async () => {
      await document.fonts.ready
      return new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))),
      )
    },
    null,
    { timeout: 30000 },
  )
}
