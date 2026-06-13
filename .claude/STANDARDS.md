# GCR Coding Standards

This project targets production OSS quality. Every file should be readable by a
contributor who has never seen the codebase.

---

## Python

### Python — Docstrings

Use **Google style** docstrings on all public modules, classes, functions, and methods.
Every module must have a module-level docstring describing its purpose.

```python
def calculate_bounding_box(coordinates: list[tuple[float, float]]) -> tuple[float, float, float, float]:
    """Calculate the bounding box for a list of (longitude, latitude) coordinate pairs.

    Iterates over all provided coordinates to find the minimum and maximum
    longitude and latitude values, returning them as a bounding box tuple
    in (min_lon, min_lat, max_lon, max_lat) order — the standard used by
    most geospatial libraries (e.g. shapely, rasterio).

    Args:
        coordinates: A list of (longitude, latitude) tuples in WGS84 decimal degrees.
            Must contain at least one coordinate pair.

    Returns:
        A four-element tuple of (min_longitude, min_latitude, max_longitude, max_latitude)
        representing the smallest axis-aligned bounding box that contains all input coordinates.

    Raises:
        ValueError: If the coordinates list is empty.

    Example:
        >>> calculate_bounding_box([(10.0, 20.0), (30.0, 40.0)])
        (10.0, 20.0, 30.0, 40.0)
    """
```

### Python — Naming

- **Verbose, self-documenting variable names.** Never abbreviate unless the abbreviation is
  universally understood in the domain (e.g. `lon`, `lat`, `crs` are fine in geospatial context).
- Prefer `user_id` over `uid`, `response_payload` over `resp`, `feature_collection` over `fc`.
- Function names should read like a verb phrase: `get_active_users`, `transform_to_wgs84`.

### Python — Types

- All public function signatures must be fully typed.
- Use `from __future__ import annotations` at the top of every file.
- Prefer `list[str]` over `List[str]` (Python 3.12+).
- Use `TypeAlias` for complex reused types.

### Python — General

- Prefer explicit over implicit.
- No bare `except:` — always catch specific exceptions.
- Raise descriptive `ValueError` / `TypeError` with context about what was wrong.
- Use `pathlib.Path` instead of `os.path` for filesystem operations.

---

## TypeScript / React

### TypeScript — JSDoc

Every exported function, hook, component, and type must have a JSDoc block.
Describe **why** the abstraction exists, not just what it does.
Use `@param`, `@returns`, and `@throws` tags for non-obvious signatures.

```ts
/**
 * Decodes a stream of server-sent NDJSON chunks into a string accumulator.
 *
 * Each chunk may contain multiple newline-delimited JSON objects. The decoder
 * maintains a buffer across calls so a single JSON object is never split
 * across two reads.
 *
 * @param reader - A {@link ReadableStreamDefaultReader} from a fetch response body.
 * @param onChunk - Called with each decoded text fragment as it arrives.
 * @returns A promise that resolves when the stream closes normally.
 * @throws {StreamDecodeError} If the stream terminates with an error frame.
 */
```

### TypeScript — Naming

- **Verbose names.** Never single-letter variables outside of trivial loop indices.
- Prefer `conversationMessages` over `messages`, `pendingUserInput` over `input`.
- React components: PascalCase. Hooks: `useCamelCase`. Utilities: `camelCase`.
- Types and interfaces: PascalCase. Avoid the `I` prefix (`Message`, not `IMessage`).

### TypeScript — Types

- `strict: true` and `erasableSyntaxOnly: true` in tsconfig — no `any`, no non-erasable transforms.
- With `erasableSyntaxOnly`, class fields set via the constructor must use `declare` so no
  field-init code is emitted. Parameter properties (`public readonly x: T` in constructors) are
  also forbidden — declare fields with `declare` and assign in the body instead.
- Use discriminated unions for state machines, never parallel boolean flags:

```ts
// Bad
isLoading: boolean; isError: boolean;

// Good
status: 'idle' | 'streaming' | 'error'
```

- Export types from the file that owns them. Re-export from a barrel `index.ts` if needed.

### TypeScript — React Patterns

- Prefer `useReducer` over multiple `useState` calls when state has more than two fields
  or when fields transition together.
- Always clean up effects: return a cleanup function and cancel `AbortController`s on unmount.
- Use `crypto.randomUUID()` for IDs — never `Math.random()`.
- Named exports only. No default exports (makes grep and refactoring reliable).
- One component per file. Barrel `index.ts` files for each component directory.

### TypeScript — Error Handling

- Never silently swallow errors. Surface them via state so the UI can respond.
- Create typed error classes (`class StreamDecodeError extends Error {}`) for
  errors that callers need to distinguish from each other.
- Use `AbortController` for any async operation that should be cancellable.
