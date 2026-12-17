import { isWritingError, writingError, type WritingError } from '../domain/errors'
import { fail, ok, type Result } from '../domain/result'

/** Runs a gateway call and turns any rejection into a `WritingError` result. */
export async function callGateway<T>(call: () => Promise<T>): Promise<Result<T, WritingError>> {
  try {
    return ok(await call())
  } catch (error) {
    return fail(isWritingError(error) ? error : writingError('network'))
  }
}
