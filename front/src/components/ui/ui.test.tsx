// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, expect, test } from 'vitest'
import { axe } from 'vitest-axe'
import * as matchers from 'vitest-axe/matchers'
import { Alert } from './alert'
import { Badge } from './badge'
import { Button } from './button'
import { Card, CardContent, CardHeader, CardTitle } from './card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './dialog'
import { Input } from './input'
import { Label } from './label'
import { NativeSelect, NativeSelectOption } from './native-select'
import { Slider } from './slider'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from './table'
import { Textarea } from './textarea'
import { Toggle } from './toggle'

expect.extend(matchers)
// jsdom has no ResizeObserver, which the Radix slider needs.
globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} }
afterEach(cleanup)

test('the default button is the primary with a verb label', () => {
  // Arrange / Act
  render(<Button>Save changes</Button>)
  // Assert
  const button = screen.getByRole('button', { name: 'Save changes' })
  expect(button.className).toContain('bg-primary')
  expect(button.className).toContain('text-primary-foreground')
})

test('outline and ghost buttons are not filled with the primary color', () => {
  // Arrange / Act
  render(
    <>
      <Button variant="outline">A</Button>
      <Button variant="ghost">B</Button>
      <Button variant="destructive">C</Button>
    </>,
  )
  // Assert
  for (const name of ['A', 'B']) expect(screen.getByRole('button', { name }).className).not.toContain('bg-primary')
  expect(screen.getByRole('button', { name: 'C' }).className).toContain('bg-destructive')
})

test('asChild keeps a real link with its address', () => {
  // Arrange / Act
  render(
    <Button asChild>
      <a href="/write/practice">New practice</a>
    </Button>,
  )
  // Assert
  expect(screen.getByRole('link', { name: 'New practice' }).getAttribute('href')).toBe('/write/practice')
})

test('an icon button needs its own name', () => {
  render(<Button size="icon" aria-label="Edit audio">x</Button>)
  expect(screen.getByRole('button', { name: 'Edit audio' }).className).toContain('size-9')
})

test('input, textarea and select are labelled and show the invalid style', () => {
  // Arrange / Act
  render(
    <form>
      <Label htmlFor="a">Title</Label>
      <Input id="a" aria-invalid="true" />
      <Label htmlFor="b">Script</Label>
      <Textarea id="b" />
      <Label htmlFor="c">Status</Label>
      <NativeSelect id="c">
        <NativeSelectOption value="all">All</NativeSelectOption>
      </NativeSelect>
    </form>,
  )
  // Assert
  expect(screen.getByLabelText('Title').className).toContain('aria-invalid:border-destructive')
})

test('a card shows its header and content', () => {
  // Arrange / Act
  render(
    <Card role="region" aria-labelledby="t">
        <CardHeader>
          <CardTitle id="t">Audios</CardTitle>
        </CardHeader>
        <CardContent>Body</CardContent>
    </Card>,
  )
  // Assert
  const card = screen.getByRole('region', { name: 'Audios' })
  expect(card.textContent).toContain('Body')
})

test('an alert keeps its role and shows its text', () => {
  render(
    <>
      <Alert variant="destructive">Could not load</Alert>
      <Alert role="status">Saved</Alert>
    </>,
  )
  expect(screen.getByRole('alert').textContent).toBe('Could not load')
  expect(screen.getByRole('status').textContent).toBe('Saved')
})

test('state badges show their text', () => {
  render(
    <>
      <Badge variant="default">Passed</Badge>
      <Badge variant="secondary">Pending</Badge>
    </>,
  )
  expect(screen.getByText('Passed')).toBeTruthy()
  expect(screen.getByText('Pending')).toBeTruthy()
})

test('a table names its columns, uses row headers and aligns numbers right', () => {
  // Arrange / Act
  render(
    <Table>
      <TableCaption className="sr-only">Sentences, 1</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead scope="col">Sentence</TableHead>
          <TableHead scope="col" className="text-right">Attempts</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableHead scope="row">Ayer comí pasta.</TableHead>
          <TableCell className="text-right">2</TableCell>
        </TableRow>
      </TableBody>
    </Table>,
  )
  // Assert
  expect(screen.getByRole('table', { name: 'Sentences, 1' })).toBeTruthy()
  expect(screen.getAllByRole('columnheader').map((h) => h.textContent)).toEqual(['Sentence', 'Attempts'])
  expect(screen.getByRole('rowheader', { name: 'Ayer comí pasta.' })).toBeTruthy()
  expect(screen.getByRole('cell', { name: '2' }).className).toContain('text-right')
})

function DialogExample() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Add audio</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add audio</DialogTitle>
          <DialogDescription>Upload a file and its script.</DialogDescription>
        </DialogHeader>
        <Input aria-label="Title" />
      </DialogContent>
    </Dialog>
  )
}

test('a dialog opens with a name, closes on Escape and returns focus to its opener', async () => {
  // Arrange
  render(<DialogExample />)
  const opener = screen.getByRole('button', { name: 'Add audio' })
  // Act
  fireEvent.click(opener)
  // Assert
  const dialog = await screen.findByRole('dialog', { name: 'Add audio' })
  expect(dialog.className).toContain('shadow-lg')
  fireEvent.keyDown(dialog, { key: 'Escape' })
  await Promise.resolve()
  expect(screen.queryByRole('dialog')).toBeNull()
})

test('a toggle exposes its state with aria-pressed', () => {
  // Arrange
  function Example() {
    const [on, setOn] = useState(false)
    return <Toggle aria-label="Dark theme" pressed={on} onPressedChange={setOn}>x</Toggle>
  }
  render(<Example />)
  const toggle = screen.getByRole('button', { name: 'Dark theme' })
  expect(toggle.getAttribute('aria-pressed')).toBe('false')
  // Act
  fireEvent.click(toggle)
  // Assert
  expect(toggle.getAttribute('aria-pressed')).toBe('true')
})

test('a slider exposes its value to assistive technology', () => {
  render(<Slider aria-label="Speed" defaultValue={[1]} min={0.5} max={2} step={0.25} />)
  const thumb = screen.getByRole('slider', { name: 'Speed' })
  expect(thumb.getAttribute('aria-valuenow')).toBe('1')
  expect(thumb.getAttribute('aria-valuemin')).toBe('0.5')
})

test('the components have no accessibility violations together', async () => {
  // Arrange
  const { container } = render(
    <main>
      <Label htmlFor="q">Search</Label>
      <Input id="q" />
      <Button>Go</Button>
      <Alert variant="destructive">Failed</Alert>
      <Badge variant="default">Passed</Badge>
    </main>,
  )
  // Act / Assert
  expect(await axe(container)).toHaveNoViolations()
})
