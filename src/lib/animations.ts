import { createAnimation, type Animation } from '@ionic/react';

/**
 * 3D "cinema door" page transition: the new page swings in on the Y axis while the old
 * one rotates away and recedes, like turning a page in 3D.
 */
export const cinemaTransition = (_baseEl: HTMLElement, opts: any): Animation => {
  const back = opts?.direction === 'back';
  const root = createAnimation().duration(560).easing('cubic-bezier(0.22, 1, 0.36, 1)');

  const inFrom = back
    ? 'perspective(1400px) translate3d(-35%,0,-260px) rotateY(28deg)'
    : 'perspective(1400px) translate3d(45%,0,-260px) rotateY(-38deg)';
  const outTo = back
    ? 'perspective(1400px) translate3d(45%,0,-260px) rotateY(-38deg)'
    : 'perspective(1400px) translate3d(-35%,0,-260px) rotateY(28deg)';

  if (opts?.enteringEl) {
    root.addAnimation(
      createAnimation()
        .addElement(opts.enteringEl)
        .beforeRemoveClass('ion-page-invisible')
        .beforeStyles({ 'transform-origin': back ? 'left center' : 'right center', 'z-index': back ? '0' : '2' })
        .fromTo('transform', inFrom, 'perspective(1400px) translate3d(0,0,0) rotateY(0deg)')
        .fromTo('opacity', '0', '1')
        .afterClearStyles(['transform-origin', 'z-index'])
    );
  }
  if (opts?.leavingEl) {
    root.addAnimation(
      createAnimation()
        .addElement(opts.leavingEl)
        .beforeStyles({ 'transform-origin': back ? 'right center' : 'left center' })
        .fromTo('transform', 'perspective(1400px) translate3d(0,0,0) rotateY(0deg)', outTo)
        .fromTo('opacity', '1', '0')
        .afterClearStyles(['transform-origin'])
    );
  }
  return root;
};
