/**
 * Проміс, який тест завершує сам. Обробник фейкового API чекає на нього, і тест вирішує,
 * коли сервер «відповість». Promise.withResolvers не підходить: його немає в нашому target ES2023
 */
export function deferred() {
  let resolve: () => void = () => undefined
  const promise = new Promise<void>((done) => {
    resolve = done
  })
  return { promise, resolve: () => resolve() }
}
