import { test, expect } from '@playwright/test'

test.describe('Modo Trampa', () => {
  test('muestra banner de aviso y estadísticas', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: /Empezar a estudiar/ }).click()
    await page.getByRole('radio', { name: /Modo Trampa/ }).click()
    await page.getByRole('button', { name: /Comenzar modo trampa/ }).click()

    await expect(page.getByText('Entrenamiento (no oficial)')).toBeVisible()

    await page.getByRole('button', { name: /^A\b/ }).first().click()
    await page.getByRole('button', { name: 'Finalizar examen' }).click()
    await page.getByRole('button', { name: 'Sí, entregar examen' }).click()

    await expect(page.getByText('Estadísticas de trampa')).toBeVisible()
    await expect(page.getByText('Caída en trampa', { exact: true })).toBeVisible()
    await expect(page.getByText('Entrenamiento: no equivale a la aprobación oficial del MTC.')).toBeVisible()
  })
})
