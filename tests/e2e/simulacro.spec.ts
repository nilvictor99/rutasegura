import { test, expect } from '@playwright/test'

test.describe('Simulacro oficial completo', () => {
  test('completa un simulacro y ve los resultados', async ({ page }) => {
    await page.goto('/')

    await expect(page.locator('h1')).toContainText('RutaSegura')
    await page.click('text=Empezar a estudiar')

    await expect(page.locator('h1')).toContainText('Elige un modo de estudio')
    await page.click('text=Simulacro oficial')
    await page.click('text=Comenzar simulacro oficial')

    await expect(page.locator('text=Pregunta 1 de 40')).toBeVisible()

    for (let i = 0; i < 5; i++) {
      await page.click('text=A')
      await page.click('text=Siguiente')
    }

    await page.click('text=Finalizar examen')
    await page.click('text=Sí, entregar examen')

    await expect(page.locator('text=¡Aprobado!, text=Desaprobado')).toBeVisible()
    await expect(page.locator('text=%')).toBeVisible()
  })

  test('reanuda un examen tras recargar', async ({ page }) => {
    await page.goto('/')
    await page.click('text=Empezar a estudiar')
    await page.click('text=Práctica por tema')
    await page.click('text=Comenzar práctica por tema')

    await page.click('text=A')
    await page.reload()

    await expect(page.locator('text=Pregunta 1 de 20')).toBeVisible()
  })
})
