// See typescript header for documentation

export function getTransferFunctionsHash(
  transferFunctions,
  useIndependentComponents,
  numberOfComponents
) {
  return transferFunctions.length > 0
    ? `${transferFunctions
        .map((tf) => tf?.getMTime() ?? 'x')
        .join('/')}-${useIndependentComponents}-${numberOfComponents}`
    : '0';
}

export function getImageDataHash(image, scalars) {
  // Don't use the image data, as the scalars will define the texture
  // If using the image data in the hash, it will cause issues when two image data
  // using the same scalars are in the same mapper (for example the VolumeMapper)
  return `${scalars.getMTime()}`;
}

export function createGraphicsResourceHolds(user) {
  // slot -> core objects held under it
  const slots = new Map();
  // core object -> number of slots holding it
  const counts = new Map();
  // The render window whose cache the counted core objects are registered in
  let heldWindow = null;

  function acquire(coreObject) {
    const count = counts.get(coreObject) ?? 0;
    if (count === 0) {
      heldWindow.registerGraphicsResourceUser(coreObject, user);
    }
    counts.set(coreObject, count + 1);
  }

  function release(coreObject) {
    const count = counts.get(coreObject) ?? 0;
    if (count > 1) {
      counts.set(coreObject, count - 1);
      return;
    }
    counts.delete(coreObject);
    heldWindow.unregisterGraphicsResourceUser(coreObject, user);
  }

  function releaseAll() {
    // A deleted window lost its cache along with its context
    if (heldWindow && !heldWindow.isDeleted()) {
      // Spread the keys, as Firefox doesn't support Iterator.forEach()
      [...counts.keys()].forEach((coreObject) =>
        heldWindow.unregisterGraphicsResourceUser(coreObject, user)
      );
    }
    counts.clear();
    slots.clear();
    heldWindow = null;
  }

  function hold(renderWindow, slot, ...coreObjects) {
    if (renderWindow !== heldWindow) {
      releaseAll();
      heldWindow = renderWindow;
    }
    const held = coreObjects.filter(Boolean);
    const previous = slots.get(slot) ?? [];
    if (
      held.length === previous.length &&
      held.every((coreObject, i) => coreObject === previous[i])
    ) {
      return;
    }
    // Acquire before releasing so a core object kept in the slot never drops
    // to zero users, which would free its resource.
    held.forEach(acquire);
    previous.forEach(release);
    if (held.length) {
      slots.set(slot, held);
    } else {
      slots.delete(slot);
    }
  }

  return { hold, releaseAll };
}

export default {
  getTransferFunctionsHash,
  getImageDataHash,
  createGraphicsResourceHolds,
};
