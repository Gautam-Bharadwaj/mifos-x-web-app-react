/**
 * Copyright since 2025 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const { retrieveAccountMock } = vi.hoisted(() => ({
  retrieveAccountMock: vi.fn(),
}))

vi.mock('@/fineract-api', () => ({
  Configuration: class {},
  ShareAccountApi: class {
    retrieveAccount = retrieveAccountMock
  },
}))

import SharesAccountGeneralTab from '../general-tab/SharesAccountGeneralTab'
import SharesAccountTransactionsTab from '../transactions-tab/SharesAccountTransactionsTab'
import SharesAccountChargesTab from '../charges-tab/SharesAccountChargesTab'
import SharesAccountDividendesTab from '../dividends-tab/SharesAccountDividendesTab'

const account = {
  id: 1,
  externalId: 'SH-EXT-7',
  currency: { name: 'US Dollar', code: 'USD' },
  summary: { totalApprovedShares: 25 },
  purchasedShares: [
    {
      id: 11,
      purchasedDate: [2024, 3, 5],
      type: { value: 'Purchase' },
      status: { value: 'Approved' },
      numberOfShares: 25,
      purchasedPrice: 10,
      amount: 250,
    },
  ],
  status: { value: 'Active' },
  charges: [
    {
      id: 3,
      name: 'Share admin fee',
      penalty: false,
      chargeTimeType: { value: 'Share Purchase' },
      chargeCalculationType: { value: 'Flat' },
      amount: 5,
      amountPaid: 0,
      amountWaived: 0,
      amountOutstanding: 5,
    },
  ],
  dividends: [
    {
      id: 9,
      transactionDate: [2024, 6, 30],
      amount: 12.5,
      transactionReference: 'DIV-2024-1',
      status: { value: 'Posted' },
    },
  ],
}

const renderTab = (tab: string, element: React.ReactNode) =>
  render(
    <MemoryRouter initialEntries={[`/clients/1/shares-accounts/1/${tab}`]}>
      <Routes>
        <Route
          path={`/clients/:clientId/shares-accounts/:sharesAccountId/${tab}`}
          element={element}
        />
      </Routes>
    </MemoryRouter>
  )

describe('Shares account view tabs', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    retrieveAccountMock.mockResolvedValue({ data: account })
  })

  afterEach(() => {
    cleanup()
  })

  it('loads the account through the API client on the General tab', async () => {
    renderTab('general', <SharesAccountGeneralTab />)

    expect(await screen.findByText('SH-EXT-7')).toBeTruthy()
    expect(screen.getByText('US Dollar [USD]')).toBeTruthy()
    expect(retrieveAccountMock).toHaveBeenCalledWith(1, 'share', {
      params: { template: false },
    })
  })

  it('lists the purchased shares on the Transactions tab', async () => {
    renderTab('transactions', <SharesAccountTransactionsTab />)

    const cell = await screen.findByText('Purchase (Approved)')
    expect(cell.closest('tr')?.textContent).toContain('25')
    expect(retrieveAccountMock).toHaveBeenCalledWith(1, 'share', {
      params: { template: false },
    })
  })

  it('lists the account charges on the Charges tab', async () => {
    renderTab('charges', <SharesAccountChargesTab />)

    const cell = await screen.findByText('Share admin fee')
    expect(cell.closest('tr')?.textContent).toContain('Share Purchase')
    expect(retrieveAccountMock).toHaveBeenCalledWith(1, 'share', {
      params: { template: false },
    })
  })

  it('lists the dividends on the Dividends tab', async () => {
    renderTab('dividends', <SharesAccountDividendesTab />)

    const cell = await screen.findByText('DIV-2024-1')
    expect(cell.closest('tr')?.textContent).toContain('Posted')
    expect(retrieveAccountMock).toHaveBeenCalledWith(1, 'share', {
      params: { template: false },
    })
  })
})
