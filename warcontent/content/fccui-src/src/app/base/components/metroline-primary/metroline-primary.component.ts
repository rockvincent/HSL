import { animate, group, query, stagger, state, style, transition, trigger } from '@angular/animations';
import { Component, EventEmitter, HostBinding, Input, OnInit, Output } from '@angular/core';
import { TableService } from '../../services/table.service';
const defaults = {
  delayEnter: '0ms',
  delayLeave: '0ms',
  timingEnter: '1s',
  timingLeave: '700ms',
};
// const ANIMATION_TIMING = '600ms ease-out';
// const left = [
//   query(':enter, :leave', 
//   style({ position: 'relative', width: '100%'}), 
//   {
//     optional: true,
//   }),
//   group([
//     query(
//       ':enter',
//       [
//         style({ transform: 'translateX(100%)' }),
//         animate('.3s ease-out', style({ transform: 'translateX(0%)' })),
//       ],
//       {
//         optional: true,
//       }
//     ),
//     query(
//       ':leave',
//       [
//         style({ transform: 'translateX(0%)' }),
//         animate('.3s ease-out', style({ transform: 'translateX(100%)' })),
//       ],
//       {
//         optional: true,
//       }
//     ),
//   ]),
// ];

// const right = [
//   query(':enter, :leave', style({ position: 'relative', width: '100%' }), {
//     optional: true,
//   }),
//   group([
//     query(
//       ':enter',
//       [
//         style({ transform: 'translateX(100%)' }),
//         animate('.3s ease-out', style({ transform: 'translateX(0%)' })),
//       ],
//       {
//         optional: true,
//       }
//     ),
//     query(
//       ':leave',
//       [
//         style({ transform: 'translateX(0%)' }),
//         animate('.3s ease-out', style({ transform: 'translateX(100%)' })),
//       ],
//       {
//         optional: true,
//       }
//     ),
//   ]),
// ];
// const left = [
//   query(':enter, :leave', style({ position: 'fixed', width: '100%' }), { optional: true }),
//   group([
//     query(':enter', [style({ transform: 'translateX(-100%)' }), animate('.3s ease-out', style({ transform: 'translateX(0%)' }))], {
//       optional: true,
//     }),
//     query(':leave', [style({ transform: 'translateX(0%)' }), animate('.3s ease-out', style({ transform: 'translateX(100%)' }))], {
//       optional: true,
//     }),
//   ]),
// ];

// const right = [
//   query(':enter, :leave', style({ position: 'fixed', width: '100%' }), { optional: true }),
//   group([
//     query(':enter', [style({ transform: 'translateX(100%)' }), animate('.3s ease-out', style({ transform: 'translateX(0%)' }))], {
//       optional: true,
//     }),
//     query(':leave', [style({ transform: 'translateX(0%)' }), animate('.3s ease-out', style({ transform: 'translateX(-100%)' }))], {
//       optional: true,
//     }),
//   ]),
// ];
@Component({
  selector: 'fcc-metroline-primary',
  templateUrl: './metroline-primary.component.html',
  styleUrls: ['./metroline-primary.component.scss'],
  animations: [
    // trigger('animImageSlider', [
    //   transition(':increment', right),
    //   transition(':decrement', left),
    // ]),
    trigger('myInsertRemoveTrigger', [
      state('in', style({ transform: 'translate(0)' })),
      // // state('out', style({ transform: 'translateX(-100%)'})),
      // transition(
      //   ':enter',
      //   [
      //     style({ transform: 'translate(100vw)' }),
      //     animate('{{timingEnter}} {{delayEnter}} ease-in-out'),
      //   ],
      //   {
      //     params: {
      //       delayEnter: defaults.delayEnter,
      //       timingEnter: defaults.timingEnter,
      //     },
      //   }
      // ),

      // transition(
      //   ':leave',
      //   [
      //     style({ transform: 'translate(0)' }),
      //     animate(
      //       '{{timingLeave}} {{delayLeave}} ease-in-out',
      //       style({ transform: 'translateX(100%)' })
      //     ),
      //   ],
      //   {
      //     params: {
      //       delayLeave: defaults.delayLeave,
      //       timingLeave: defaults.timingLeave,
      //     },
      //   }
      // ),

      state('out', style({ transform: 'translateX(100%)' })),
      transition(
        ':enter',
        [
          style({ transform: 'translate(-100%)' }),
          animate('{{timingEnter}} {{delayEnter}} ease-in-out'),
        ],
        {
          params: {
            delayEnter: defaults.delayEnter,
            timingEnter: defaults.timingEnter,
          },
        }
      ),

      // transition(
      //   ':leave',
      //   [
      //     style({ transform: 'translate(100vw)' }),
      //     animate(
      //       '{{timingLeave}} {{delayLeave}} ease-in-out',
      //       style({ transform: 'translateX(100vw)' })
      //     ),
      //   ],
      //   {
      //     params: {
      //       delayLeave: defaults.delayLeave,
      //       timingLeave: defaults.timingLeave,
      //     },
      //   }
      // ),
    ]),
  ],
  // animations: [
  //   trigger('flyInOutRTL', [
  //     state('in', style({ transform: 'translate(0)' })),
  //     state('out', style({ transform: 'translateX(-100%)'})),
  //     transition(
  //       ':enter',
  //       [
  //         style({ transform: 'translate(100vw)' }),
  //         animate('{{timingEnter}} {{delayEnter}} ease-in-out'),
  //       ],
  //       {
  //         params: {
  //           delayEnter: defaults.delayEnter,
  //           timingEnter: defaults.timingEnter,
  //         },
  //       }
  //     ),
  //     transition(
  //       ':leave',
  //       [
  //         style({ transform: 'translate(0)' }),
  //         animate(
  //           '{{timingLeave}} {{delayLeave}} ease-in-out',
  //           style({ transform: 'translateX(-100vw)' })
  //         ),
  //       ],
  //       {
  //         params: {
  //           delayLeave: defaults.delayLeave,
  //           timingLeave: defaults.timingLeave,
  //         },
  //       }
  //     ),
  //   ]),
  // ],
  //  animations: [
  //   trigger("slideInOut", [
  //     state('in', style({ transform: 'translateX(0)',opacity:1 })),
  //     state('out', style({ transform: 'translateX(-100%)',opacity:0 })),
  //     transition("in => out", [
  //         // style({ transform: "translateX({{start}}100%)" }),
  //         animate("0.9s ease-out"
  //         // , style({ transform: "translateX(0)" })
  //         )
  //     ]),
  //     transition("out => in", [
  //         // style({ transform: "translateX(0)" }),
  //         animate("0.9s ease-out"
  //         // , style({ transform: "translateX({{end}}100%)" })
  //         )
  //     ])
  //   ])
  // ],
  // animations: [
  //   trigger("slideInOut", [
  //     transition("void => *", [
  //         style({ transform: "translateX({{start}}100%)" }),
  //         animate("0.9s ease-out", style({ transform: "translateX(0)" }))
  //     ]),
  //     transition("* => void", [
  //         style({ transform: "translateX(0)" }),
  //         animate("0.9s ease-out", style({ transform: "translateX({{end}}100%)" }))
  //     ])
  //   ])
  // ],
})
export class MetrolinePrimaryComponent implements OnInit {
  secondLevelNodes: any[] = [];
  @Input() showNodes: any;
  @Input() nodes: any;
  @Input() currentIndex: any;
  @Output() clickedNode: EventEmitter<any> = new EventEmitter<any>();
  displaySecondaryNodes: any[] = [];
  selectedNode: any;
  selectedEvent: any;
  selectedEventStep: any;
  selectedSubEvent: any;
  selectedSubEventStep: any;
  disableBackButton: boolean;
  disableForwardButton: boolean = false;

  langDir = localStorage.getItem('langDir');
  constructor(private tableService: TableService) { }

  ngOnInit(): void {
    this.disableBackButton = (this.currentIndex === 0) ? true : false;
    if (this.nodes && this.nodes.length < 6) {
      this.disableBackButton = true;
      this.disableForwardButton = true;
    }
  }

  onClickTnx(node) {
    if (node.styleClass === "closed-icon" || node.styleClass === "expiry-icon") {
      return false;
    }
    if (node.subEvents && node.subEvents.length > 0) {
      return false;
    }
    const rowData = {
      product_code: node.productCode,
      sub_product_code: node.subProductCode,
      ref_id: node.refId,
      tnx_id: node.tnxId,
      tnx_type_code: node.tnxTypeCode,
      tnx_stat_code: node.tnxStatCode,
      sub_tnx_type_code: node.subTnxTypeCode,
      cust_ref_id: node.custRefId
    }
    const event = {};
    this.tableService.onClickView(event, rowData);
  }

  ngOnChanges() {
  }

  onMatMiniFabClicked(node) {
    const openedNode = this.nodes.filter(data => data.icon === 'keyboard_arrow_down');
    if (openedNode && openedNode.length > 0 && node.index !== openedNode[0].index) {
      if (openedNode[0].icon === 'keyboard_arrow_down') {
        if (openedNode[0].subEvents && openedNode[0].subEvents.length > 0) {
          openedNode[0].subEvents.forEach(subEvent => {
            subEvent.showStep = false;
            subEvent.icon = 'keyboard_arrow_right';
          });
        }
        openedNode[0].icon = 'keyboard_arrow_right';
        openedNode[0].showStep = false;
      }
    }
    if (node.icon === 'keyboard_arrow_right') {
      node.icon = 'keyboard_arrow_down';
      if (node.steps.length > 0 || node.subEvent.length > 0) {
        node.showStep = true;
      } else {
        node.showStep = false;
      }
    } else if (node.icon === 'keyboard_arrow_down') {
      node.icon = 'keyboard_arrow_right';
      node.showStep = false;
      if (node.subEvents && node.subEvents.length > 0) {
        node.subEvents.forEach(subEvent => {
          subEvent.showStep = false;
          subEvent.icon = 'keyboard_arrow_right';
        });
      }
    }
    this.disableBackButton = (node.index === 0) ? true : false;
    this.clickedNode.emit(node);
  }

  public onNavigate(dir: 'left' | 'right' | 'inner-right' | 'inner-left'): void {
    this.resetNodes();
    switch (dir) {
      case 'left':
        this.goForward();
        break;
      case 'right':
        this.goBack();
        break;
      case 'inner-right':
        this.goLatest();
        break;
      case 'inner-left':
        this.goFirst();
        break;
    }
  }

  goLatest() {
    this.showNodes = [];
    this.currentIndex = this.nodes.length > 5 ? this.nodes.length - 5 : 0;
    // const currentIndex = this.nodes.length-5;
    const nodesLength = this.nodes.length > 5 ? 5 : this.nodes.length;
    for (let i = this.currentIndex; i < (nodesLength + this.currentIndex); i++) {
      this.showNodes.push(this.nodes[i]);
    }
  }

  goFirst() {
    this.showNodes = [];
    this.currentIndex = 0;
    // const currentIndex = this.nodes.length-5;
    const nodesLength = this.nodes.length > 5 ? 5 : this.nodes.length;
    for (let i = this.currentIndex; i < (nodesLength + this.currentIndex); i++) {
      this.showNodes.push(this.nodes[i]);
    }
  }

  goForward() {
    if (this.showNodes[3] && this.nodes[this.showNodes[3].index + 1]) {
      this.showNodes.shift();
      if (this.nodes && this.nodes[this.showNodes[3].index]) {
        this.showNodes.push(this.nodes[this.showNodes[3].index]);
      }
    }
  }
  goBack() {
    if (this.showNodes && this.showNodes.length > 4) {
      if (this.showNodes[this.showNodes.length - 1] && this.nodes[this.showNodes[this.showNodes.length - 1].index - 1]) {
        this.showNodes.pop();
        if (this.nodes && this.nodes[this.showNodes[0].index]) {
          this.showNodes.unshift(this.nodes[this.showNodes[0].index - 2]);
        }
      }
    } else {
      if (this.showNodes[this.showNodes.length - 1] && this.nodes[this.showNodes[this.showNodes.length - 1].index - 1]) {
        if (this.nodes && this.nodes[this.showNodes[0].index - 1]) {
          this.showNodes.unshift(this.nodes[this.showNodes[0].index - 2]);
        }
      }
    }
  }

  resetNodes() {
    const openedNode = this.nodes.filter(node => node.icon === 'keyboard_arrow_down');
    if (openedNode && openedNode.length > 0) {
      // this.onMatMiniFabClicked(openedNode[0]);
      if (openedNode[0].icon === 'keyboard_arrow_down') {
        openedNode[0].icon = 'keyboard_arrow_right';
        openedNode[0].showStep = false;
        if (openedNode[0].subEvents && openedNode[0].subEvents.length > 0) {
          openedNode[0].subEvents.forEach(subEvent => {
            subEvent.showStep = false;
            subEvent.icon = 'keyboard_arrow_right';
          });
        }
      }
    }
  }
}
