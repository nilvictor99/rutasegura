import { test, expect } from '@playwright/test'

test.describe('Simulacro oficial completo', () => {
  test('completa un simulacro y ve los resultados', async ({ page }) => {
    await page.goto('/')

    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'Simulador de Licencia de Conducir'
    )
    await page.getByRole('button', { name: /Empezar a estudiar/ }).click()

    await expect(page.getByRole('heading', { name: 'Elige un modo de estudio' })).toBeVisible()
    await page.getByRole('radio', { name: /Simulacro oficial/ }).click()
    await page.getByRole('button', { name: /Comenzar simulacro oficial/ }).click()

    await expect(page.getByRole('heading', { name: 'Pregunta 1 de 40' })).toBeVisible()

    for (let i = 0; i < 5; i++) {
      await page.getByRole('button', { name: /^A\b/ }).first().click()
      if (i < 4) await page.getByRole('button', { name: 'Siguiente' }).click()
    }

    await page.getByRole('button', { name: 'Finalizar examen' }).click()
    await page.getByRole('button', { name: 'Sí, entregar examen' }).click()

    await expect(page.getByText(/¡Aprobado!|Desaprobado/)).toBeVisible()
    await expect(page.getByText(/Umbral oficial/)).toBeVisible()
  })

  test('reanuda un examen tras recargar', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: /Empezar a estudiar/ }).click()
    await page.getByRole('radio', { name: /Práctica por tema/ }).click()
    await page.getByRole('button', { name: /Comenzar práctica por tema/ }).click()

    await page.getByRole('button', { name: /^A\b/ }).first().click()
    await page.reload()

    await expect(page.getByText('Tienes un examen en curso')).toBeVisible()
    await page.getByRole('button', { name: 'Continuar' }).click()
    await expect(page.getByRole('heading', { name: 'Pregunta 1 de 20' })).toBeVisible()
  })
})
