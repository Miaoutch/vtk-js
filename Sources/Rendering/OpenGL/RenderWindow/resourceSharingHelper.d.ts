import vtkImageData from '../../../Common/DataModel/ImageData';
import vtkDataArray from '../../../Common/Core/DataArray';
import { vtkObject } from '../../../interfaces';
import { vtkOpenGLRenderWindow } from '../RenderWindow';

/**
 * Compute and return a hash than can be used for caching resources
 *
 * @param transferFunction The transfer function, it can be any vtkObject, but is usually a vtkTransferFunction
 * @param useIndependentComponents A boolean taken from the image or volume property, using getIndependentComponents()
 * @param numberOfComponents Taken from the data array, using getNumberOfComponents()
 */
export function getTransferFunctionsHash(
  transferFunctions: (vtkObject | null | undefined)[],
  useIndependentComponents: boolean,
  numberOfComponents: number
): string;

/**
 * Compute and return a hash than can be used for caching resources
 *
 * @param image The image data that contains the scalars
 * @param scalars The scalars used for rendering
 */
export function getImageDataHash(
  image: vtkImageData,
  scalars: vtkDataArray
): string;

/**
 * The core objects a user holds in an OpenGL render window's shared graphics
 * resource cache.
 */
export type vtkGraphicsResourceHolds = {
  /**
   * Hold the given core objects under a named slot, in place of whatever the
   * slot held before. Null entries are ignored, and holding nothing empties
   * the slot. A core object held in several slots counts as one user of its
   * resource, and the window frees the resource once no user holds it.
   * Holds belong to the window they were taken on, so holding on another
   * window first releases every hold on the previous one.
   *
   * @param renderWindow The OpenGL render window that caches the resources
   * @param slot A name for what the core objects are used as
   * @param coreObjects The core objects that key the cached resources, such
   * as a data array, a transfer function or an array of per label values
   */
  hold(
    renderWindow: vtkOpenGLRenderWindow,
    slot: string,
    ...coreObjects: (vtkObject | readonly number[] | null | undefined)[]
  ): void;

  /**
   * Stop using every held resource and empty all slots. The resources are
   * released on the window they were held on, unless it has been deleted.
   */
  releaseAll(): void;
};

/**
 * Track the shared graphics resources a user, usually a mapper, draws with.
 * Hold a resource whether it was just built or found in the cache, so the
 * window keeps it until no user needs it.
 *
 * @param user The object registered as the resource user
 */
export function createGraphicsResourceHolds(
  user: vtkObject
): vtkGraphicsResourceHolds;

declare const defaultExport: {
  getTransferFunctionsHash: typeof getTransferFunctionsHash;
  getImageDataHash: typeof getImageDataHash;
  createGraphicsResourceHolds: typeof createGraphicsResourceHolds;
};

export default defaultExport;
