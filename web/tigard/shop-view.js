import { Box3, Frustum, Matrix4, Vector3 } from 'three'

// The public wall can be glass across its full length. Include the reveals
// and both panes on a corner. A full shell is needed before this test is safe.
function opening({ x, z, w, a }, height) {
  const dx = (Math.abs(Math.cos(a)) * w) / 2 + 0.36
  const dz = (Math.abs(Math.sin(a)) * w) / 2 + 0.36
  return new Box3(new Vector3(x - dx, -0.12, z - dz), new Vector3(x + dx, height + 0.12, z + dz))
}
export function shopView(rooms) {
  const windows = new Map(
    rooms
      .filter((r) => r.plan.height)
      .map((r) => [r, [r.unit, r.side].filter(Boolean).map((s) => opening(s, r.plan.height))]),
  )
  const view = new Frustum(),
    clip = new Matrix4()
  return (eye, room) => {
    const panes = windows.get(room)
    if (!panes) return false
    // The corner bays have return glazing and reflecting cases. Keep the
    // concourse while alongside them, even when the glass just left frame.
    if (room.side && room.depthAt(eye.position.x, eye.position.z) <= room.side.w + 0.36) return false
    eye.updateMatrixWorld()
    view.setFromProjectionMatrix(clip.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse))
    return !panes.some((b) => view.intersectsBox(b))
  }
}
