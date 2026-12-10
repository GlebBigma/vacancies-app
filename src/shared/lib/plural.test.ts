import { describe, expect, it } from 'vitest'

import { pluralize } from './plural'

const forms = { one: 'вакансію', few: 'вакансії', many: 'вакансій', other: 'вакансії' }

describe('pluralize', () => {
  it.each([
    [1, 'вакансію'],
    [21, 'вакансію'],
    [101, 'вакансію'],
    [2, 'вакансії'],
    [4, 'вакансії'],
    [22, 'вакансії'],
    [0, 'вакансій'],
    [5, 'вакансій'],
    [11, 'вакансій'],
    [14, 'вакансій'],
    [111, 'вакансій'],
  ])('%i → %s', (count, expected) => {
    expect(pluralize(count, forms)).toBe(expected)
  })

  it('falls back to other when a form is missing', () => {
    expect(pluralize(1, { other: 'шт.' })).toBe('шт.')
  })
})
