export type PageLink={label:string;href:string};
export type PageImage={src:string;alt:string;credit:string;licence:string;authorized:boolean};
export type Person={id:string;name:string;office:string;image:string;alt:string;email:string;intro:string;biography:string;responsibilities:string[];assumedOffice:string;tenure:string;authorized:boolean};
export type PageSection={id:string;type:string;heading:string;text:string;theme:string;layout:string;visible:boolean;links:PageLink[];images:PageImage[];cards:{heading:string;text:string;link:PageLink|null}[];video:{src:string;poster:string;captions:string;transcript:string;credit:string;authorized:boolean}|null;people:Person[];contacts:{name:string;purpose:string;email:string;phone:string;hours:string;location:string;visible:boolean;approved:boolean;reviewOn:string}[]};
export type PageDocument={id:string;path:string;title:string;seo:{title:string;description:string};status:string;revision:number;author:string;reviewer:string;reviewNote?:string;scheduledFor:string;updatedAt:string;sections:PageSection[]};
export function validate(doc:unknown,options?:{publicOnly?:boolean}):PageDocument;
export function validateCollection(docs:unknown,options?:{publicOnly?:boolean}):PageDocument[];
export function safeLink(x:string):boolean;
export function mediaPath(x:string,kind?:string):boolean;
export function readRelease(x:unknown):Promise<PageDocument[]>;
export function hash(x:unknown):Promise<string>;

export function stable(x:unknown):string;

export function validateAsset(a:unknown):Promise<Uint8Array>;
