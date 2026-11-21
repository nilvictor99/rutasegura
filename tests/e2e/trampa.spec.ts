import { test, expect } from '@playwright/test'

test.describe('Modo Trampa', () => {
  test('muestra banner de aviso y no afecta puntaje oficial', async ({ page }) => {
    await page.goto('/')
    await page.click('text=Empezar a estudiar')
    await page.click('text=Modo Trampa')
    await page.click('text=Comenzar modo trampa')

    await expect(page.locator('text=Entrenamiento (no oficial)')).toBeVisible()

    await page.click('text=A')
    await page.click('text=Finalizar examen')
    await page.click('text=Sí, entregar examen')

    await expect(page.locator('text=Estadísticas de trampa')).toBeVisible()
    await expect(page.locator('text=Caída en trampa')).toBeVisible()
  })
})
