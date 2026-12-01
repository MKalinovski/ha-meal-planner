var Fe=Object.defineProperty;var Ue=Object.getOwnPropertyDescriptor;var u=(o,s,t,e)=>{for(var i=e>1?void 0:e?Ue(s,t):s,r=o.length-1,a;r>=0;r--)(a=o[r])&&(i=(e?a(s,t,i):a(i))||i);return e&&i&&Fe(s,t,i),i};var st=globalThis,rt=st.ShadowRoot&&(st.ShadyCSS===void 0||st.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,$t=Symbol(),se=new WeakMap,G=class{constructor(s,t,e){if(this._$cssResult$=!0,e!==$t)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=s,this.t=t}get styleSheet(){let s=this.o,t=this.t;if(rt&&s===void 0){let e=t!==void 0&&t.length===1;e&&(s=se.get(t)),s===void 0&&((this.o=s=new CSSStyleSheet).replaceSync(this.cssText),e&&se.set(t,s))}return s}toString(){return this.cssText}},re=o=>new G(typeof o=="string"?o:o+"",void 0,$t),A=(o,...s)=>{let t=o.length===1?o[0]:s.reduce((e,i,r)=>e+(a=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+o[r+1],o[0]);return new G(t,o,$t)},oe=(o,s)=>{if(rt)o.adoptedStyleSheets=s.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of s){let e=document.createElement("style"),i=st.litNonce;i!==void 0&&e.setAttribute("nonce",i),e.textContent=t.cssText,o.appendChild(e)}},wt=rt?o=>o:o=>o instanceof CSSStyleSheet?(s=>{let t="";for(let e of s.cssRules)t+=e.cssText;return re(t)})(o):o;var{is:Be,defineProperty:He,getOwnPropertyDescriptor:Ke,getOwnPropertyNames:qe,getOwnPropertySymbols:We,getPrototypeOf:Ge}=Object,ot=globalThis,ae=ot.trustedTypes,Ze=ae?ae.emptyScript:"",Ve=ot.reactiveElementPolyfillSupport,Z=(o,s)=>o,V={toAttribute(o,s){switch(s){case Boolean:o=o?Ze:null;break;case Object:case Array:o=o==null?o:JSON.stringify(o)}return o},fromAttribute(o,s){let t=o;switch(s){case Boolean:t=o!==null;break;case Number:t=o===null?null:Number(o);break;case Object:case Array:try{t=JSON.parse(o)}catch{t=null}}return t}},at=(o,s)=>!Be(o,s),ne={attribute:!0,type:String,converter:V,reflect:!1,useDefault:!1,hasChanged:at};Symbol.metadata??=Symbol("metadata"),ot.litPropertyMetadata??=new WeakMap;var R=class extends HTMLElement{static addInitializer(s){this._$Ei(),(this.l??=[]).push(s)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(s,t=ne){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(s)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(s,t),!t.noAccessor){let e=Symbol(),i=this.getPropertyDescriptor(s,e,t);i!==void 0&&He(this.prototype,s,i)}}static getPropertyDescriptor(s,t,e){let{get:i,set:r}=Ke(this.prototype,s)??{get(){return this[t]},set(a){this[t]=a}};return{get:i,set(a){let c=i?.call(this);r?.call(this,a),this.requestUpdate(s,c,e)},configurable:!0,enumerable:!0}}static getPropertyOptions(s){return this.elementProperties.get(s)??ne}static _$Ei(){if(this.hasOwnProperty(Z("elementProperties")))return;let s=Ge(this);s.finalize(),s.l!==void 0&&(this.l=[...s.l]),this.elementProperties=new Map(s.elementProperties)}static finalize(){if(this.hasOwnProperty(Z("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Z("properties"))){let t=this.properties,e=[...qe(t),...We(t)];for(let i of e)this.createProperty(i,t[i])}let s=this[Symbol.metadata];if(s!==null){let t=litPropertyMetadata.get(s);if(t!==void 0)for(let[e,i]of t)this.elementProperties.set(e,i)}this._$Eh=new Map;for(let[t,e]of this.elementProperties){let i=this._$Eu(t,e);i!==void 0&&this._$Eh.set(i,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(s){let t=[];if(Array.isArray(s)){let e=new Set(s.flat(1/0).reverse());for(let i of e)t.unshift(wt(i))}else s!==void 0&&t.push(wt(s));return t}static _$Eu(s,t){let e=t.attribute;return e===!1?void 0:typeof e=="string"?e:typeof s=="string"?s.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(s=>this.enableUpdating=s),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(s=>s(this))}addController(s){(this._$EO??=new Set).add(s),this.renderRoot!==void 0&&this.isConnected&&s.hostConnected?.()}removeController(s){this._$EO?.delete(s)}_$E_(){let s=new Map,t=this.constructor.elementProperties;for(let e of t.keys())this.hasOwnProperty(e)&&(s.set(e,this[e]),delete this[e]);s.size>0&&(this._$Ep=s)}createRenderRoot(){let s=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return oe(s,this.constructor.elementStyles),s}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(s=>s.hostConnected?.())}enableUpdating(s){}disconnectedCallback(){this._$EO?.forEach(s=>s.hostDisconnected?.())}attributeChangedCallback(s,t,e){this._$AK(s,e)}_$ET(s,t){let e=this.constructor.elementProperties.get(s),i=this.constructor._$Eu(s,e);if(i!==void 0&&e.reflect===!0){let r=(e.converter?.toAttribute!==void 0?e.converter:V).toAttribute(t,e.type);this._$Em=s,r==null?this.removeAttribute(i):this.setAttribute(i,r),this._$Em=null}}_$AK(s,t){let e=this.constructor,i=e._$Eh.get(s);if(i!==void 0&&this._$Em!==i){let r=e.getPropertyOptions(i),a=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:V;this._$Em=i;let c=a.fromAttribute(t,r.type);this[i]=c??this._$Ej?.get(i)??c,this._$Em=null}}requestUpdate(s,t,e,i=!1,r){if(s!==void 0){let a=this.constructor;if(i===!1&&(r=this[s]),e??=a.getPropertyOptions(s),!((e.hasChanged??at)(r,t)||e.useDefault&&e.reflect&&r===this._$Ej?.get(s)&&!this.hasAttribute(a._$Eu(s,e))))return;this.C(s,t,e)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(s,t,{useDefault:e,reflect:i,wrapped:r},a){e&&!(this._$Ej??=new Map).has(s)&&(this._$Ej.set(s,a??t??this[s]),r!==!0||a!==void 0)||(this._$AL.has(s)||(this.hasUpdated||e||(t=void 0),this._$AL.set(s,t)),i===!0&&this._$Em!==s&&(this._$Eq??=new Set).add(s))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let s=this.scheduleUpdate();return s!=null&&await s,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,r]of this._$Ep)this[i]=r;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[i,r]of e){let{wrapped:a}=r,c=this[i];a!==!0||this._$AL.has(i)||c===void 0||this.C(i,void 0,r,c)}}let s=!1,t=this._$AL;try{s=this.shouldUpdate(t),s?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(e){throw s=!1,this._$EM(),e}s&&this._$AE(t)}willUpdate(s){}_$AE(s){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(s)),this.updated(s)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(s){return!0}update(s){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(s){}firstUpdated(s){}};R.elementStyles=[],R.shadowRootOptions={mode:"open"},R[Z("elementProperties")]=new Map,R[Z("finalized")]=new Map,Ve?.({ReactiveElement:R}),(ot.reactiveElementVersions??=[]).push("2.1.2");var At=globalThis,le=o=>o,nt=At.trustedTypes,ce=nt?nt.createPolicy("lit-html",{createHTML:o=>o}):void 0,me="$lit$",D=`lit$${Math.random().toFixed(9).slice(2)}$`,ve="?"+D,Ye=`<${ve}>`,L=document,Q=()=>L.createComment(""),J=o=>o===null||typeof o!="object"&&typeof o!="function",Rt=Array.isArray,Qe=o=>Rt(o)||typeof o?.[Symbol.iterator]=="function",kt=`[ 	
\f\r]`,Y=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,de=/-->/g,pe=/>/g,j=RegExp(`>|${kt}(?:([^\\s"'>=/]+)(${kt}*=${kt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),he=/'/g,ue=/"/g,fe=/^(?:script|style|textarea|title)$/i,Dt=o=>(s,...t)=>({_$litType$:o,strings:s,values:t}),l=Dt(1),lt=Dt(2),Li=Dt(3),w=Symbol.for("lit-noChange"),h=Symbol.for("lit-nothing"),ge=new WeakMap,I=L.createTreeWalker(L,129);function _e(o,s){if(!Rt(o)||!o.hasOwnProperty("raw"))throw Error("invalid template strings array");return ce!==void 0?ce.createHTML(s):s}var Je=(o,s)=>{let t=o.length-1,e=[],i,r=s===2?"<svg>":s===3?"<math>":"",a=Y;for(let c=0;c<t;c++){let n=o[c],d,g,p=-1,_=0;for(;_<n.length&&(a.lastIndex=_,g=a.exec(n),g!==null);)_=a.lastIndex,a===Y?g[1]==="!--"?a=de:g[1]!==void 0?a=pe:g[2]!==void 0?(fe.test(g[2])&&(i=RegExp("</"+g[2],"g")),a=j):g[3]!==void 0&&(a=j):a===j?g[0]===">"?(a=i??Y,p=-1):g[1]===void 0?p=-2:(p=a.lastIndex-g[2].length,d=g[1],a=g[3]===void 0?j:g[3]==='"'?ue:he):a===ue||a===he?a=j:a===de||a===pe?a=Y:(a=j,i=void 0);let y=a===j&&o[c+1].startsWith("/>")?" ":"";r+=a===Y?n+Ye:p>=0?(e.push(d),n.slice(0,p)+me+n.slice(p)+D+y):n+D+(p===-2?c:y)}return[_e(o,r+(o[t]||"<?>")+(s===2?"</svg>":s===3?"</math>":"")),e]},X=class o{constructor({strings:s,_$litType$:t},e){let i;this.parts=[];let r=0,a=0,c=s.length-1,n=this.parts,[d,g]=Je(s,t);if(this.el=o.createElement(d,e),I.currentNode=this.el.content,t===2||t===3){let p=this.el.content.firstChild;p.replaceWith(...p.childNodes)}for(;(i=I.nextNode())!==null&&n.length<c;){if(i.nodeType===1){if(i.hasAttributes())for(let p of i.getAttributeNames())if(p.endsWith(me)){let _=g[a++],y=i.getAttribute(p).split(D),F=/([.?@])?(.*)/.exec(_);n.push({type:1,index:r,name:F[2],strings:y,ctor:F[1]==="."?Tt:F[1]==="?"?Ct:F[1]==="@"?zt:B}),i.removeAttribute(p)}else p.startsWith(D)&&(n.push({type:6,index:r}),i.removeAttribute(p));if(fe.test(i.tagName)){let p=i.textContent.split(D),_=p.length-1;if(_>0){i.textContent=nt?nt.emptyScript:"";for(let y=0;y<_;y++)i.append(p[y],Q()),I.nextNode(),n.push({type:2,index:++r});i.append(p[_],Q())}}}else if(i.nodeType===8)if(i.data===ve)n.push({type:2,index:r});else{let p=-1;for(;(p=i.data.indexOf(D,p+1))!==-1;)n.push({type:7,index:r}),p+=D.length-1}r++}}static createElement(s,t){let e=L.createElement("template");return e.innerHTML=s,e}};function U(o,s,t=o,e){if(s===w)return s;let i=e!==void 0?t._$Co?.[e]:t._$Cl,r=J(s)?void 0:s._$litDirective$;return i?.constructor!==r&&(i?._$AO?.(!1),r===void 0?i=void 0:(i=new r(o),i._$AT(o,t,e)),e!==void 0?(t._$Co??=[])[e]=i:t._$Cl=i),i!==void 0&&(s=U(o,i._$AS(o,s.values),i,e)),s}var St=class{constructor(s,t){this._$AV=[],this._$AN=void 0,this._$AD=s,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(s){let{el:{content:t},parts:e}=this._$AD,i=(s?.creationScope??L).importNode(t,!0);I.currentNode=i;let r=I.nextNode(),a=0,c=0,n=e[0];for(;n!==void 0;){if(a===n.index){let d;n.type===2?d=new tt(r,r.nextSibling,this,s):n.type===1?d=new n.ctor(r,n.name,n.strings,this,s):n.type===6&&(d=new Et(r,this,s)),this._$AV.push(d),n=e[++c]}a!==n?.index&&(r=I.nextNode(),a++)}return I.currentNode=L,i}p(s){let t=0;for(let e of this._$AV)e!==void 0&&(e.strings!==void 0?(e._$AI(s,e,t),t+=e.strings.length-2):e._$AI(s[t])),t++}},tt=class o{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(s,t,e,i){this.type=2,this._$AH=h,this._$AN=void 0,this._$AA=s,this._$AB=t,this._$AM=e,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let s=this._$AA.parentNode,t=this._$AM;return t!==void 0&&s?.nodeType===11&&(s=t.parentNode),s}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(s,t=this){s=U(this,s,t),J(s)?s===h||s==null||s===""?(this._$AH!==h&&this._$AR(),this._$AH=h):s!==this._$AH&&s!==w&&this._(s):s._$litType$!==void 0?this.$(s):s.nodeType!==void 0?this.T(s):Qe(s)?this.k(s):this._(s)}O(s){return this._$AA.parentNode.insertBefore(s,this._$AB)}T(s){this._$AH!==s&&(this._$AR(),this._$AH=this.O(s))}_(s){this._$AH!==h&&J(this._$AH)?this._$AA.nextSibling.data=s:this.T(L.createTextNode(s)),this._$AH=s}$(s){let{values:t,_$litType$:e}=s,i=typeof e=="number"?this._$AC(s):(e.el===void 0&&(e.el=X.createElement(_e(e.h,e.h[0]),this.options)),e);if(this._$AH?._$AD===i)this._$AH.p(t);else{let r=new St(i,this),a=r.u(this.options);r.p(t),this.T(a),this._$AH=r}}_$AC(s){let t=ge.get(s.strings);return t===void 0&&ge.set(s.strings,t=new X(s)),t}k(s){Rt(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,e,i=0;for(let r of s)i===t.length?t.push(e=new o(this.O(Q()),this.O(Q()),this,this.options)):e=t[i],e._$AI(r),i++;i<t.length&&(this._$AR(e&&e._$AB.nextSibling,i),t.length=i)}_$AR(s=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);s!==this._$AB;){let e=le(s).nextSibling;le(s).remove(),s=e}}setConnected(s){this._$AM===void 0&&(this._$Cv=s,this._$AP?.(s))}},B=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(s,t,e,i,r){this.type=1,this._$AH=h,this._$AN=void 0,this.element=s,this.name=t,this._$AM=i,this.options=r,e.length>2||e[0]!==""||e[1]!==""?(this._$AH=Array(e.length-1).fill(new String),this.strings=e):this._$AH=h}_$AI(s,t=this,e,i){let r=this.strings,a=!1;if(r===void 0)s=U(this,s,t,0),a=!J(s)||s!==this._$AH&&s!==w,a&&(this._$AH=s);else{let c=s,n,d;for(s=r[0],n=0;n<r.length-1;n++)d=U(this,c[e+n],t,n),d===w&&(d=this._$AH[n]),a||=!J(d)||d!==this._$AH[n],d===h?s=h:s!==h&&(s+=(d??"")+r[n+1]),this._$AH[n]=d}a&&!i&&this.j(s)}j(s){s===h?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,s??"")}},Tt=class extends B{constructor(){super(...arguments),this.type=3}j(s){this.element[this.name]=s===h?void 0:s}},Ct=class extends B{constructor(){super(...arguments),this.type=4}j(s){this.element.toggleAttribute(this.name,!!s&&s!==h)}},zt=class extends B{constructor(s,t,e,i,r){super(s,t,e,i,r),this.type=5}_$AI(s,t=this){if((s=U(this,s,t,0)??h)===w)return;let e=this._$AH,i=s===h&&e!==h||s.capture!==e.capture||s.once!==e.once||s.passive!==e.passive,r=s!==h&&(e===h||i);i&&this.element.removeEventListener(this.name,this,e),r&&this.element.addEventListener(this.name,this,s),this._$AH=s}handleEvent(s){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,s):this._$AH.handleEvent(s)}},Et=class{constructor(s,t,e){this.element=s,this.type=6,this._$AN=void 0,this._$AM=t,this.options=e}get _$AU(){return this._$AM._$AU}_$AI(s){U(this,s)}};var Xe=At.litHtmlPolyfillSupport;Xe?.(X,tt),(At.litHtmlVersions??=[]).push("3.3.3");var be=(o,s,t)=>{let e=t?.renderBefore??s,i=e._$litPart$;if(i===void 0){let r=t?.renderBefore??null;e._$litPart$=i=new tt(s.insertBefore(Q(),r),r,void 0,t??{})}return i._$AI(o),i};var Mt=globalThis,C=class extends R{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let s=super.createRenderRoot();return this.renderOptions.renderBefore??=s.firstChild,s}update(s){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(s),this._$Do=be(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return w}};C._$litElement$=!0,C.finalized=!0,Mt.litElementHydrateSupport?.({LitElement:C});var ti=Mt.litElementPolyfillSupport;ti?.({LitElement:C});(Mt.litElementVersions??=[]).push("4.2.2");var ei={attribute:!0,type:String,converter:V,reflect:!1,hasChanged:at},ii=(o=ei,s,t)=>{let{kind:e,metadata:i}=t,r=globalThis.litPropertyMetadata.get(i);if(r===void 0&&globalThis.litPropertyMetadata.set(i,r=new Map),e==="setter"&&((o=Object.create(o)).wrapped=!0),r.set(t.name,o),e==="accessor"){let{name:a}=t;return{set(c){let n=s.get.call(this);s.set.call(this,c),this.requestUpdate(a,n,o,!0,c)},init(c){return c!==void 0&&this.C(a,void 0,o,c),c}}}if(e==="setter"){let{name:a}=t;return function(c){let n=this[a];s.call(this,c),this.requestUpdate(a,n,o,!0,c)}}throw Error("Unsupported decorator location: "+e)};function z(o){return(s,t)=>typeof t=="object"?ii(o,s,t):((e,i,r)=>{let a=i.hasOwnProperty(r);return i.constructor.createProperty(r,e),a?Object.getOwnPropertyDescriptor(i,r):void 0})(o,s,t)}function m(o){return z({...o,state:!0,attribute:!1})}var dt={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},pt=o=>(...s)=>({_$litDirective$:o,values:s}),H=class{constructor(s){}get _$AU(){return this._$AM._$AU}_$AT(s,t,e){this._$Ct=s,this._$AM=t,this._$Ci=e}_$AS(s,t){return this.update(s,t)}update(s,t){return this.render(...t)}};var b=pt(class extends H{constructor(o){if(super(o),o.type!==dt.ATTRIBUTE||o.name!=="class"||o.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(o){return" "+Object.keys(o).filter(s=>o[s]).join(" ")+" "}update(o,[s]){if(this.st===void 0){this.st=new Set,o.strings!==void 0&&(this.nt=new Set(o.strings.join(" ").split(/\s/).filter(e=>e!=="")));for(let e in s)s[e]&&!this.nt?.has(e)&&this.st.add(e);return this.render(s)}let t=o.element.classList;for(let e of this.st)e in s||(t.remove(e),this.st.delete(e));for(let e in s){let i=!!s[e];i===this.st.has(e)||this.nt?.has(e)||(i?(t.add(e),this.st.add(e)):(t.remove(e),this.st.delete(e)))}return w}});var ye="important",si=" !"+ye,M=pt(class extends H{constructor(o){if(super(o),o.type!==dt.ATTRIBUTE||o.name!=="style"||o.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(o){return Object.keys(o).reduce((s,t)=>{let e=o[t];return e==null?s:s+`${t=t.includes("-")?t:t.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${e};`},"")}update(o,[s]){let{style:t}=o.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(s)),this.render(s);for(let e of this.ft)s[e]==null&&(this.ft.delete(e),e.includes("-")?t.removeProperty(e):t[e]=null);for(let e in s){let i=s[e];if(i!=null){this.ft.add(e);let r=typeof i=="string"&&i.endsWith(si);e.includes("-")||r?t.setProperty(e,r?i.slice(0,-11):i,r?ye:""):t[e]=i}}return w}});var O=class extends C{};u([z({attribute:!1})],O.prototype,"hass",2);var ht=A`
  :host {
    color: var(--primary-text-color);
    font-family: var(--paper-font-body1_-_font-family, inherit);
  }
  a {
    color: var(--primary-color);
  }
  .muted {
    color: var(--secondary-text-color);
  }
  code {
    background: var(--secondary-background-color);
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 0.9em;
  }
  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 8px 0;
    border-bottom: 1px solid var(--divider-color);
  }
  .row:last-child {
    border-bottom: none;
  }
  .value {
    font-weight: 500;
  }
  .pill {
    display: inline-block;
    padding: 2px 10px;
    border-radius: 12px;
    background: var(--primary-color);
    color: var(--text-primary-color, #fff);
    font-size: 0.85em;
  }
`;var ut="meal_planner",jt="meal-planner-panel",et="meal-planner-card",xe="Karta: Posi\u0142ki na tydzie\u0144",$e="Zaplanowane posi\u0142ki na najbli\u017Csze 7 dni.",It=["breakfast","lunch","dinner","snack"];function Lt(o,s,t={}){return o.callWS({type:`${ut}/${s}`,...t})}function gt(o,s){return o.connection.subscribeMessage(t=>s(t.state),{type:`${ut}/subscribe`})}async function Ot(o,s){return s.length?(await Lt(o,"sign_media",{paths:s})).urls:{}}async function Pt(o,s){let t=o.auth?.accessToken??o.auth?.data?.access_token,e=new FormData;e.append("file",s);let i=await fetch(`/api/${ut}/upload`,{method:"POST",body:e,headers:t?{authorization:`Bearer ${t}`}:void 0});if(!i.ok)throw new Error(await i.text()||`upload failed (${i.status})`);let{path:r}=await i.json();return r}var mt={recipes:[],plan:[],tags:[]};function we(o){return[...o.recipes].sort((s,t)=>s.title.localeCompare(t.title))}function E(o,s){return o.recipes.find(t=>t.id===s)}function ri(o){return[...new Set(o.recipes.flatMap(s=>s.tags))].sort()}function Nt(o){let s=o.tags.map(i=>i.name),t=new Set(s.map(i=>i.toLowerCase())),e=ri(o).filter(i=>!t.has(i.toLowerCase()));return[...s,...e]}function ke(o,s){return o.tags.find(e=>e.name.toLowerCase()===s.toLowerCase())?.color||P(s)}function oi(o){return`${o.getFullYear()}-${String(o.getMonth()+1).padStart(2,"0")}-${String(o.getDate()).padStart(2,"0")}`}function vt(){let o=[],s=new Date;for(let t=0;t<7;t++)o.push(oi(new Date(s.getFullYear(),s.getMonth(),s.getDate()+t)));return o}function Ft(o,s,t){return o.plan.find(e=>e.date===s&&e.slot===t)}function Se(o){let s=new Date(o+"T00:00:00");return Number.isNaN(s.getTime())?o:s.toLocaleDateString("pl",{weekday:"short",month:"short",day:"numeric"})}function ft(o,s){if(s===0)return"Dzi\u015B";if(s===1)return"Jutro";let t=new Date(o+"T00:00:00");return Number.isNaN(t.getTime())?o:t.toLocaleDateString("pl",{weekday:"long"})}function Ut(o){let s=new Date(o+"T00:00:00");return Number.isNaN(s.getTime())?o:s.toLocaleDateString("pl",{month:"short",day:"numeric"})}function ai(o){let s=Math.round(o*10)/10;return String(s)}function Te(o,s){if(!s)return o;if(!o)return s;let t=o.toLowerCase(),e=s.toLowerCase();return t===e||t.endsWith(` ${e}`)?o:`${o} ${s}`}function Ce(o,s){let t=String(o.quantity).trim(),e=typeof o.quantity=="number"?o.quantity:Number(t),i=t===""||Number.isNaN(e)?t:ai(e*s);return Te(i,o.unit)}function ze(o){return Te(String(o.quantity).trim(),o.unit)}var ni=[["calories","kcal"],["protein","bia\u0142ko g"],["carbs","w\u0119glowodany g"],["fat","t\u0142uszcz g"]];function Ee(o){return ni.filter(([s])=>typeof o.nutrition?.[s]=="number").map(([s,t])=>({label:t,value:o.nutrition[s]}))}var K=["#4fd1c5","#7c93ff","#ff8a65","#ba68c8","#ffca42","#81c784","#4fc3f7","#f06292","#90a4ae"],Bt="#0d1013";function P(o){if(!o)return K[K.length-1];let s=0;for(let t=0;t<o.length;t++)s=s*31+o.charCodeAt(t)|0;return K[Math.abs(s)%K.length]}function k(o,s,t,e){let i=o%10,r=o%100;return o===1?s:i>=2&&i<=4&&(r<12||r>14)?t:e}var Ae=["AC","AD","AE","AF","AG","AI","AL","AM","AO","AQ","AR","AS","AT","AU","AW","AX","AZ","BA","BB","BD","BE","BF","BG","BH","BI","BJ","BL","BM","BN","BO","BQ","BR","BS","BT","BV","BW","BY","BZ","CA","CC","CD","CF","CG","CH","CI","CK","CL","CM","CN","CO","CP","CQ","CR","CU","CV","CW","CX","CY","CZ","DE","DG","DJ","DK","DM","DO","DZ","EC","EE","EG","EH","ER","ES","ET","FI","FJ","FK","FM","FO","FR","GA","GB","GD","GE","GF","GG","GH","GI","GL","GM","GN","GP","GQ","GR","GS","GT","GU","GW","GY","HK","HM","HN","HR","HT","HU","ID","IE","IL","IM","IN","IO","IQ","IR","IS","IT","JE","JM","JO","JP","KE","KG","KH","KI","KM","KN","KP","KR","KW","KY","KZ","LA","LB","LC","LI","LK","LR","LS","LT","LU","LV","LY","MA","MC","MD","ME","MF","MG","MH","MK","ML","MM","MN","MO","MP","MQ","MR","MS","MT","MU","MV","MW","MX","MY","MZ","NA","NC","NE","NF","NG","NI","NL","NO","NP","NR","NU","NZ","OM","PA","PE","PF","PG","PH","PK","PL","PM","PN","PR","PS","PT","PW","PY","QA","RE","RO","RS","RU","RW","SA","SB","SC","SD","SE","SG","SH","SI","SJ","SK","SL","SM","SN","SO","SR","SS","ST","SV","SX","SY","SZ","TA","TC","TD","TF","TG","TH","TJ","TK","TL","TM","TN","TO","TR","TT","TV","TW","TZ","UA","UG","UM","US","UY","UZ","VA","VC","VE","VG","VI","VN","VU","WF","WS","XK","YE","YT","ZA","ZM","ZW"];var li=(()=>{try{return new Intl.DisplayNames(["pl"],{type:"region"})}catch{return}})();function q(o){if(!o)return"";try{return li?.of(o)??o}catch{return o}}function it(o){return/^[A-Z]{2}$/.test(o)?String.fromCodePoint(...[...o].map(s=>127462+s.charCodeAt(0)-65)):""}function S(o){return o?`${it(o)} ${q(o)}`:""}var Re;function Ht(){return Re??=Ae.map(o=>({code:o,name:q(o)})).sort((o,s)=>o.name.localeCompare(s.name,"pl")),Re}var _t;function ci(){return _t??=(async()=>{let o=new URL("world.json",import.meta.url);o.search=new URL(import.meta.url).search;let s=await fetch(o);if(!s.ok)throw new Error(`HTTP ${s.status}`);return await s.json()})(),_t.catch(()=>_t=void 0),_t}var di=10,pi=5,hi=o=>o<.5?4*o*o*o:1-(-2*o+2)**3/2,x=class extends C{constructor(){super(...arguments);this.counts={};this.selected=[];this.zoomTarget=null;this._world=null;this._error="";this._view=[0,0,1e3,500];this._hover=null;this._width=0;this._pulse="";this._pointers=new Map;this._press=null;this._pinch=null;this._frame=0;this._reset=()=>{this._world&&this._animateTo([0,0,this._world.w,this._world.h])};this._onPointerDown=t=>{if(t.button===0){if(t.currentTarget.setPointerCapture(t.pointerId),this._pointers.set(t.pointerId,{x:t.clientX,y:t.clientY}),cancelAnimationFrame(this._frame),this._pointers.size===1){let e=t.target.getAttribute("data-code")??"";this._press={x:t.clientX,y:t.clientY,view:this._view,code:e,moved:!1}}else if(this._pointers.size===2){let[e,i]=[...this._pointers.values()],[r,a]=this._toMap((e.x+i.x)/2,(e.y+i.y)/2);this._pinch={dist:Math.hypot(e.x-i.x,e.y-i.y),view:this._view,cx:r,cy:a},this._press=null}}};this._onPointerMove=t=>{if(t.pointerType==="mouse"&&!this._pointers.size){let p=t.target.getAttribute("data-code"),_=this.getBoundingClientRect();this._hover=p?{code:p,x:t.clientX-_.left,y:t.clientY-_.top,flip:t.clientX-_.left>_.width*.65}:null}if(!this._pointers.has(t.pointerId))return;if(this._pointers.set(t.pointerId,{x:t.clientX,y:t.clientY}),this._pinch&&this._pointers.size===2){let[p,_]=[...this._pointers.values()],y=Math.hypot(p.x-_.x,p.y-_.y)/(this._pinch.dist||1),[F,Ne,Qt,Jt]=this._pinch.view,{cx:Xt,cy:te}=this._pinch,ee=Qt/y,ie=Jt/y;this._view=this._clamp([Xt-(Xt-F)*ee/Qt,te-(te-Ne)*ie/Jt,ee,ie]);return}let e=this._press;if(!e)return;let i=t.clientX-e.x,r=t.clientY-e.y;if(!e.moved&&Math.hypot(i,r)<pi)return;e.moved=!0,this._hover=null;let[a,c,n,d]=e.view,g=n/(this._width||1);this._view=this._clamp([a-i*g,c-r*g,n,d])};this._onPointerUp=t=>{if(!this._pointers.delete(t.pointerId))return;let e=this._press;if(e&&!e.moved&&e.code&&t.type==="pointerup"){let i=t.shiftKey||t.ctrlKey||t.metaKey;this.dispatchEvent(new CustomEvent("country-click",{detail:{code:e.code,add:i},bubbles:!0,composed:!0}))}this._pointers.size<2&&(this._pinch=null),this._pointers.size||(this._press=null)};this._onWheel=t=>{if(!t.ctrlKey&&!t.metaKey)return;t.preventDefault();let[e,i]=this._toMap(t.clientX,t.clientY),r=Math.exp(-t.deltaY*.01),[a,c,n,d]=this._view,g=n/r,p=d/r;cancelAnimationFrame(this._frame),this._view=this._clamp([e-(e-a)*g/n,i-(i-c)*p/d,g,p])}}connectedCallback(){super.connectedCallback(),ci().then(t=>{this._world=t,this._view=[0,0,t.w,t.h],this.zoomTarget&&this._zoomTo(this.zoomTarget.code)},t=>this._error=t instanceof Error?t.message:String(t)),this._resize=new ResizeObserver(([t])=>this._width=t.contentRect.width),this._resize.observe(this)}disconnectedCallback(){super.disconnectedCallback(),this._resize?.disconnect(),cancelAnimationFrame(this._frame)}updated(t){t.has("zoomTarget")&&this.zoomTarget&&this._world&&this._zoomTo(this.zoomTarget.code)}_clamp([t,e,i]){let r=this._world,a=Math.min(r.w,Math.max(r.w/di,i)),c=a*r.h/r.w;return[Math.min(Math.max(t,0),r.w-a),Math.min(Math.max(e,0),r.h-c),a,c]}_animateTo(t,e=650){cancelAnimationFrame(this._frame);let i=this._view,r=this._clamp(t),a=performance.now(),c=n=>{let d=Math.min(1,(n-a)/e),g=hi(d);this._view=i.map((p,_)=>p+(r[_]-p)*g),d<1&&(this._frame=requestAnimationFrame(c))};this._frame=requestAnimationFrame(c)}_zoomTo(t){let e=this._world,i=e?.countries.find(y=>y.c===t);if(this._pulse=t,!e||!i)return;let[r,a,c,n]=i.b,d=Math.max((c-r)*2.6,(n-a)*2.6*e.w/e.h,e.w/6),g=d*e.h/e.w,[p,_]=[(r+c)/2,(a+n)/2];this._animateTo([p-d/2,_-g/2,d,g],800)}_zoomBy(t,e,i){let[r,a,c,n]=this._view,d=e??r+c/2,g=i??a+n/2,p=c/t,_=n/t;this._animateTo([d-(d-r)*p/c,g-(g-a)*_/n,p,_],220)}_toMap(t,e){let r=this.renderRoot.querySelector("svg").getBoundingClientRect(),[a,c,n,d]=this._view;return[a+(t-r.left)/r.width*n,c+(e-r.top)/r.height*d]}get _unitsPerPx(){return this._width?this._view[2]/this._width:1}render(){if(this._error)return l`<div class="msg">Nie udało się wczytać mapy (${this._error}).</div>`;let t=this._world;if(!t)return l`<div class="msg">Wczytuję mapę…</div>`;let e=this.counts,i=Math.max(1,...Object.values(e)),r=Math.log1p(i),a=p=>`color-mix(in srgb, var(--primary-color) ${Math.round(22+70*(Math.log1p(p)/r))}%, var(--card-background-color))`,c=this._view[2]<t.w-.5,n=3.4*this._unitsPerPx,d=this._hover,g=d?e[d.code]??0:0;return l`
      <div class="wrap">
        <svg
          class=${c?"zoomed":""}
          viewBox=${this._view.join(" ")}
          style=${`aspect-ratio: ${t.w} / ${t.h}`}
          role="img"
          aria-label="Mapa świata. Kolor kraju pokazuje, ile ma dań; kliknięcie pokazuje dania tego kraju."
          @pointerdown=${this._onPointerDown}
          @pointermove=${this._onPointerMove}
          @pointerup=${this._onPointerUp}
          @pointercancel=${this._onPointerUp}
          @pointerleave=${()=>this._hover=null}
          @wheel=${this._onWheel}
        >
          ${t.land.map(p=>lt`<path class="land" d=${p}></path>`)}
          ${t.countries.map(p=>{let _=e[p.c]??0,y=["country",_?"has":"none",this.selected.includes(p.c)?"sel":"",this._pulse===p.c?"pulse":"",d?.code===p.c?"hover":""].join(" ");return lt`<path class=${y} d=${p.d} data-code=${_?p.c:h}
              style=${_?`fill: ${a(_)}`:""}></path>`})}
          ${t.countries.filter(p=>p.s&&e[p.c]).map(p=>lt`<circle
                class=${`dot ${this.selected.includes(p.c)?"sel":""} ${this._pulse===p.c?"pulse":""}`}
                cx=${p.p[0]} cy=${p.p[1]} r=${n} data-code=${p.c}
                style=${`fill: ${a(e[p.c])}`}></circle>`)}
        </svg>
        ${d?l`<div
              class=${d.flip?"tip flip":"tip"}
              style=${`left: ${d.x}px; top: ${d.y}px`}
              role="presentation"
            >
              ${S(d.code)} ·
              ${g} ${k(g,"danie","dania","da\u0144")}
            </div>`:h}
        <div class="zoom">
          <button aria-label="Przybliż" title="Przybliż" @click=${()=>this._zoomBy(1.8)}>+</button>
          <button aria-label="Oddal" title="Oddal" @click=${()=>this._zoomBy(1/1.8)}>−</button>
          ${c?l`<button aria-label="Cały świat" title="Cały świat" @click=${this._reset}>⤢</button>`:h}
        </div>
      </div>
    `}};x.styles=A`
    :host {
      display: block;
      /* Keep the whole map within ~400 px of height on wide screens. */
      max-width: 900px;
      margin: 0 auto;
    }
    .wrap {
      position: relative;
      border-radius: 14px;
      overflow: hidden;
      background: color-mix(in srgb, var(--primary-color) 6%, var(--secondary-background-color));
    }
    .msg {
      padding: 48px 12px;
      text-align: center;
      color: var(--secondary-text-color);
      font-size: 0.85rem;
    }
    svg {
      display: block;
      width: 100%;
      height: auto;
      touch-action: pan-y;
      user-select: none;
      -webkit-user-select: none;
      cursor: grab;
    }
    svg.zoomed {
      touch-action: none;
    }
    svg:active {
      cursor: grabbing;
    }
    path,
    circle {
      stroke: var(--card-background-color);
      stroke-width: 0.6px;
      vector-effect: non-scaling-stroke;
      stroke-linejoin: round;
    }
    .land,
    .country.none {
      fill: color-mix(in srgb, var(--secondary-text-color) 18%, var(--card-background-color));
    }
    .country.has,
    .dot {
      cursor: pointer;
      transition: fill 0.25s;
    }
    .country.hover,
    .dot:hover {
      stroke: var(--primary-text-color);
      stroke-width: 1.2px;
    }
    .country.sel,
    .dot.sel {
      fill: var(--accent-color, #ff9800) !important;
      stroke: var(--primary-text-color);
      stroke-width: 1.4px;
    }
    .dot {
      stroke-width: 1px;
    }
    .pulse {
      animation: pulse 0.9s ease-in-out 4;
    }
    @keyframes pulse {
      50% {
        stroke: var(--accent-color, #ff9800);
        stroke-width: 4px;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .pulse {
        animation: none;
      }
    }
    .tip {
      position: absolute;
      transform: translate(12px, -130%);
      pointer-events: none;
      white-space: nowrap;
      background: var(--card-background-color);
      color: var(--primary-text-color);
      border: 1px solid var(--divider-color);
      border-radius: 8px;
      padding: 5px 9px;
      font-size: 0.8rem;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    }
    .tip.flip {
      transform: translate(calc(-100% - 12px), -130%);
    }
    .zoom {
      position: absolute;
      right: 8px;
      bottom: 8px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .zoom button {
      width: 32px;
      height: 32px;
      border-radius: 8px;
      border: 1px solid var(--divider-color);
      background: var(--card-background-color);
      color: var(--primary-text-color);
      font: inherit;
      font-size: 1.05rem;
      line-height: 1;
      cursor: pointer;
    }
  `,u([z({attribute:!1})],x.prototype,"counts",2),u([z({attribute:!1})],x.prototype,"selected",2),u([z({attribute:!1})],x.prototype,"zoomTarget",2),u([m()],x.prototype,"_world",2),u([m()],x.prototype,"_error",2),u([m()],x.prototype,"_view",2),u([m()],x.prototype,"_hover",2),u([m()],x.prototype,"_width",2),u([m()],x.prototype,"_pulse",2);customElements.get("meal-planner-world-map")||customElements.define("meal-planner-world-map",x);var ui=["recipes","discover","planner","shopping"],gi={recipes:"Przepisy",discover:"Odkrywaj",planner:"Plan",shopping:"Zakupy"},De=()=>({countries:[],tags:[],sources:[],include:[],exclude:[],maxMinutes:0,sort:"default",seed:mi()}),Kt=o=>o.charAt(0).toUpperCase()+o.slice(1);function mi(){return Math.floor(Date.now()/864e5)}var vi=48,Me=14,fi=5,Pe="meal_planner.discover.";function qt(o,s){try{let t=localStorage.getItem(Pe+o);return t===null?s:JSON.parse(t)}catch{return s}}function Wt(o,s){try{localStorage.setItem(Pe+o,JSON.stringify(s))}catch{}}var je=window.matchMedia?.("(min-width: 640px)").matches??!0,_i=window.matchMedia?.("(pointer: coarse)").matches??!1,Gt=10,Ie=[{key:"mine",label:"Moje"},{key:"mealdb",label:"Przepisy"},{key:"wikidata",label:"Pomys\u0142y"}],Le={mine:"M\xF3j",mealdb:"Przepis",wikidata:"Pomys\u0142"},bi=[0,15,30,45,60,90],bt={breakfast:"\u015Aniadanie",lunch:"Obiad",dinner:"Kolacja",snack:"Przek\u0105ska"},Zt="Ten tydzie\u0144",yi={"json-ld":"dane przepisu",microdata:"znaczniki przepisu",ai:"tekst, przez AI"};function $(o){return o instanceof Error?o.message:o&&typeof o=="object"&&"message"in o?String(o.message):String(o)}var xt=()=>({name:"",quantity:"",unit:"",category:""}),yt=()=>({title:"",tags:[],servings:2,photos:[],ingredients:[xt()],stepsText:"",description:"",prepMinutes:0,cookMinutes:0,nutrition:{},sourceUrl:"",country:"",importedPhotos:[]}),f=(o,s=20,t=2.2)=>l`
  <svg
    viewBox="0 0 24 24"
    width=${s}
    height=${s}
    fill="none"
    stroke="currentColor"
    stroke-width=${t}
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d=${o}></path>
  </svg>
`,Vt=l`
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    aria-hidden="true"
  >
    <circle cx="11" cy="11" r="7"></circle>
    <path d="M21 21l-4.3-4.3"></path>
  </svg>
`,T="M6 6l12 12M18 6L6 18",xi="M4 6h16M7 12h10M10 18h4",$i="M12 21a9 9 0 100-18 9 9 0 000 18zM3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 010 18M12 3a14 14 0 000 18",wi="M6 9l6 6 6-6",ki="M6 15l6-6 6 6",Si="M16 4h4v4M4 20l16-16M20 16v4h-4M15 15l5 5M4 4l5 5",W="M12 5v14M5 12h14",Yt="M19 13H5v-2h14v2Z",Ti="M4 12.5l5 5L20 6.5",Ci="M15 6l-6 6 6 6",zi="M9 6l6 6-6 6",Oe="M5 7h14M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",Ei="M4 20h4l10-10-4-4L4 16v4zM14.5 5.5l4 4",Ai="M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.6 1.6 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.6 1.6 0 00-2.7 1.1V21a2 2 0 11-4 0v-.1A1.6 1.6 0 006.9 19.4l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.6 1.6 0 00-1.1-2.7H3a2 2 0 110-4h.1A1.6 1.6 0 004.6 6.9l-.1-.1a2 2 0 112.8-2.8l.1.1a1.6 1.6 0 002.7-1.1V3a2 2 0 114 0v.1a1.6 1.6 0 002.7 1.1l.1-.1a2 2 0 112.8 2.8l-.1.1a1.6 1.6 0 001.1 2.7H21a2 2 0 110 4h-.1a1.6 1.6 0 00-1.5 1z",v=class extends O{constructor(){super(...arguments);this.narrow=!1;this._state=mt;this._tab="recipes";this._sheet=null;this._toast="";this._query="";this._tagFilter="";this._pickerQuery="";this._pickerTag="";this._pickerCatalog=[];this._pickerCatalogTotal=0;this._pickerCatalogLoading=!1;this._catalogDownloading=!1;this._adoptingRef="";this._dQuery="";this._dFilters=De();this._dItems=[];this._dTotal=0;this._dFacets=null;this._dStatus=null;this._dLoading=!1;this._dError="";this._dFiltersOpen=je;this._dMapOpen=qt("mapOpen",je);this._dFullOnly=qt("fullOnly",!0);this._dFocus=null;this._dRolled="";this._dRolling=!1;this._dAllCountries=!1;this._dAllTags=!1;this._dIncludeDraft="";this._dExcludeDraft="";this._dish=null;this._dishError="";this._detailServings=null;this._galleryIndex=0;this._busy=!1;this._draft=yt();this._importUrl="";this._importing=!1;this._importSource="";this._importUsedAi=!1;this._importWarnings=[];this._cookStep=0;this._screenAwake=!1;this._newTag="";this._editingTag=null;this._items=[];this._checked=[];this._exporting=!1;this._signed={};this._pickerSeq=0;this._dSeq=0;this._dRecipeCount=-1;this._week=vt();this._closeSheet=()=>{this._sheet?.kind==="add"&&this._discardDraftPhotos(),this._sheet?.kind==="cook"&&this._releaseWakeLock(),this._sheet=null,this._busy=!1};this._export=async()=>{if(!this.hass||this._exporting)return;let t=this._activeChecked;this._exporting=!0;try{let i=(await this.hass.callWS({type:"call_service",domain:"meal_planner",service:"export_to_shopping",service_data:{start_date:this._week[0],end_date:this._week[6],list:Zt,exclude:t},return_response:!0}))?.response?.item_count??0;this._showToast(`Wyeksportowano pozycje: ${i} \u2192 \u201E${Zt}\u201D`),this._checked=this._items.map(r=>r.key)}catch(e){this._showToast(`Eksport nie powi\xF3d\u0142 si\u0119: ${$(e)}`)}finally{this._exporting=!1}};this._addTag=async()=>{let t=this._newTag.trim();t&&await this._tagOp(this._call("add_tag",{name:t}),`Added \u201C${t}\u201D`)&&(this._newTag="")};this._addDraftPhotos=async()=>{let t=await this._pickFiles(!0);t.length&&this._patchDraft({photos:[...this._draft.photos,...t.map(e=>({file:e,url:URL.createObjectURL(e)}))]})};this._runImport=async()=>{let t=this._importUrl.trim();if(!(!t||this._importing)){this._importing=!0,this._importWarnings=[],this._importSource="",this._importUsedAi=!1;try{let{draft:e,source:i,used_ai:r,warnings:a}=await this._call("import_url",{url:t}),c=e.ingredients.map(n=>({name:n.name,quantity:n.quantity===""?"":String(n.quantity),unit:n.unit,category:n.category}));this._discardDraftPhotos(),this._draft={title:e.title,tags:e.tags,servings:e.servings||2,photos:[],ingredients:c.length?c:[xt()],stepsText:e.steps.join(`
`),description:e.description,prepMinutes:e.prep_minutes,cookMinutes:e.cook_minutes,nutrition:e.nutrition,sourceUrl:e.source_url,country:e.country||this._draft.country,importedPhotos:e.photos},this._importSource=i,this._importUsedAi=r,this._importWarnings=a,await this._signImported(e.photos),this._showToast(`Zaimportowano \u201E${e.title}\u201D`)}catch(e){this._showToast(`Import nie powi\xF3d\u0142 si\u0119: ${$(e)}`)}finally{this._importing=!1}}};this._saveRecipe=async()=>{if(!this.hass)return;let t=this._draft,e=t.title.trim();if(!(!e||this._busy)){this._busy=!0;try{let i=[...t.importedPhotos];for(let r of t.photos)i.push(await Pt(this.hass,r.file));await this._call("add_recipe",{title:e,tags:t.tags,servings:t.servings,photos:i,ingredients:t.ingredients.filter(r=>r.name.trim()).map(r=>({name:r.name.trim(),quantity:r.quantity.trim(),unit:r.unit.trim(),category:r.category.trim()})),steps:t.stepsText.split(`
`).map(r=>r.trim()).filter(Boolean),...t.description?{description:t.description}:{},...t.prepMinutes?{prep_minutes:t.prepMinutes}:{},...t.cookMinutes?{cook_minutes:t.cookMinutes}:{},...Object.keys(t.nutrition).length?{nutrition:t.nutrition}:{},...t.sourceUrl?{source_url:t.sourceUrl}:{},...t.country?{country:t.country}:{}}),this._discardDraftPhotos(),this._draft=yt(),this._resetImport(),this._sheet=null,this._showToast(`Dodano \u201E${e}\u201D do przepis\xF3w`)}catch(i){this._showToast(`Nie uda\u0142o si\u0119 zapisa\u0107: ${$(i)}`)}finally{this._busy=!1}}}}connectedCallback(){super.connectedCallback(),this._maybeSubscribe()}disconnectedCallback(){super.disconnectedCallback(),this._unsub?.then(t=>t()),this._unsub=void 0,clearTimeout(this._toastTimer),clearTimeout(this._pickerTimer),clearTimeout(this._dTimer),this._releaseWakeLock(),this._discardDraftPhotos()}willUpdate(t){t.has("hass")&&this._maybeSubscribe()}_maybeSubscribe(){!this.hass||this._unsub||(this._unsub=gt(this.hass,t=>this._onState(t)))}_onState(t){this._state=t,this._signPhotos(t),this._tab==="shopping"&&this._loadAggregate(),this._tab==="discover"&&t.recipes.length!==this._dRecipeCount&&this._queueDiscover(0)}async _signPhotos(t){if(!this.hass)return;let e=t.recipes.flatMap(i=>i.photos).filter(i=>!(i in this._signed));if(e.length)try{let i=await Ot(this.hass,[...new Set(e)]);this._signed={...this._signed,...i}}catch{}}_call(t,e){return this.hass?Lt(this.hass,t,e):Promise.resolve(void 0)}_showToast(t){clearTimeout(this._toastTimer),this._toast=t;let e=Math.max(2600,t.length*55);this._toastTimer=window.setTimeout(()=>this._toast="",e)}_pickFiles(t){return new Promise(e=>{let i=document.createElement("input");i.type="file",i.accept="image/*",i.multiple=t,i.addEventListener("change",()=>e([...i.files??[]]),{once:!0}),i.addEventListener("cancel",()=>e([]),{once:!0}),i.click()})}_discardDraftPhotos(){this._draft.photos.forEach(t=>URL.revokeObjectURL(t.url))}_photo(t,e,i){let r=t?this._signed[t]:void 0;if(r)return l`<img class="photo" src=${r} alt=${i} loading="lazy" />`;let a=P(e),c=`repeating-linear-gradient(135deg, ${a}, ${a} 12px,
      color-mix(in srgb, ${a} 78%, #000) 12px, color-mix(in srgb, ${a} 78%, #000) 24px)`;return l`<div class="photo placeholder" style=${M({background:c})}></div>`}_tagPill(t){return l`<span
      class="tag"
      style=${M({background:ke(this._state,t),color:Bt})}
      >${t}</span
    >`}get _detailRecipe(){return this._sheet?.kind==="detail"||this._sheet?.kind==="place"?E(this._state,this._sheet.recipeId):void 0}_filtered(t,e){let i=t.trim().toLowerCase();return we(this._state).filter(r=>(!e||r.tags.includes(e))&&(!i||r.title.toLowerCase().includes(i)||r.tags.some(a=>a.includes(i))))}_meta(t){let e=t.prep_minutes+t.cook_minutes,i=`${t.servings} ${k(t.servings,"porcja","porcje","porcji")}`;return[S(t.country),i,e?`${e} min`:""].filter(Boolean).join(" \xB7 ")}_countrySelect(t,e,i){return l`<select
      class="input country-select"
      aria-label=${i}
      @change=${r=>e(r.target.value)}
    >
      <option value="" ?selected=${!t}>— nie wybrano —</option>
      ${Ht().map(r=>l`<option value=${r.code} ?selected=${r.code===t}>
            ${it(r.code)} ${r.name}
          </option>`)}
    </select>`}get _activeChecked(){let t=new Set(this._items.map(e=>e.key));return this._checked.filter(e=>t.has(e))}render(){return l`
      <div class="app-header">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        <div class="title">Posiłki</div>
        <button
          class="icon-btn header-btn"
          title="Zarządzaj tagami"
          aria-label="Zarządzaj tagami"
          @click=${()=>this._openSettings()}
        >
          ${f(Ai,22,2)}
        </button>
      </div>

      <div class="tabs" role="tablist">
        ${ui.map(t=>l`<button
            class=${b({tab:!0,active:this._tab===t})}
            role="tab"
            aria-selected=${this._tab===t}
            @click=${()=>this._selectTab(t)}
          >
            ${gi[t]}
          </button>`)}
      </div>

      <div class="content">
        <div class=${b({inner:!0,wide:this._tab==="discover"})}>
          ${this._tab==="recipes"?this._renderRecipes():this._tab==="discover"?this._renderDiscover():this._tab==="planner"?this._renderPlanner():this._renderShopping()}
        </div>
      </div>

      ${this._tab==="shopping"&&this._items.length?this._renderExportBar():h}
      ${this._tab==="recipes"&&!this._sheet?this._renderFab():h}
      ${this._sheet&&this._sheet.kind!=="cook"?l`<div class="backdrop" @click=${this._closeSheet}></div>`:h}
      ${this._renderSheet()}
      ${this._toast?l`<div class="toast" role="status">${this._toast}</div>`:h}
    `}_selectTab(t){this._tab=t,this._sheet=null,t==="shopping"&&this._loadAggregate();let e=this._dFacets===null||this._dStatus&&this._catalogBusy(this._dStatus);t==="discover"&&e&&this._searchDiscover()}_renderFab(){return l`<button
      class="fab"
      title="Dodaj przepis"
      aria-label="Dodaj przepis"
      @click=${()=>{this._draft=yt(),this._resetImport(),this._sheet={kind:"add"}}}
    >
      ${f(W,24,2.6)}
    </button>`}_renderRecipes(){let t=this._filtered(this._query,this._tagFilter);return l`
      <div class="search">
        ${Vt}
        <input
          placeholder="Szukaj przepisów…"
          aria-label="Szukaj przepisów"
          .value=${this._query}
          @input=${e=>this._query=e.target.value}
        />
      </div>

      ${this._renderChips(Nt(this._state),this._tagFilter,e=>this._tagFilter=e)}

      ${t.length===0?l`<div class="empty">
            ${this._state.recipes.length===0?l`Nie ma jeszcze przepisów. Kliknij <b>+</b>, aby dodać pierwszy.`:l`Żaden przepis nie pasuje do filtrów.`}
          </div>`:l`<div class="recipe-grid">
            ${t.map(e=>l`
                <div
                  class="recipe-card"
                  role="button"
                  tabindex="0"
                  @click=${()=>this._openDetail(e)}
                  @keydown=${i=>i.key==="Enter"&&this._openDetail(e)}
                >
                  ${this._photo(e.photos[0],e.id,e.title)}
                  <div class="recipe-body">
                    <div class="recipe-title">${e.title}</div>
                    <div class="sub">${this._meta(e)}</div>
                    <div class="tags">${e.tags.slice(0,3).map(i=>this._tagPill(i))}</div>
                  </div>
                </div>
              `)}
          </div>`}
    `}_renderChips(t,e,i){return t.length?l`<div class="chips">
      ${[{key:"",label:"Wszystkie"},...t.map(r=>({key:r,label:r}))].map(r=>l`<button
          class=${b({chip:!0,active:e===r.key})}
          @click=${()=>i(e===r.key?"":r.key)}
        >
          ${r.label}
        </button>`)}
    </div>`:h}_openDetail(t){this._sheet={kind:"detail",recipeId:t.id},this._detailServings=t.servings,this._galleryIndex=0}get _dActiveCount(){let t=this._dFilters;return t.countries.length+t.tags.length+t.sources.length+t.include.length+t.exclude.length+(t.maxMinutes?1:0)}_patchFilters(t){this._dFilters={...this._dFilters,...t},this._dFocus&&!this._dFilters.countries.includes(this._dFocus.code)&&(this._dFocus=null),this._queueDiscover(0)}_pickCountry(t,e=!1){let i=this._dFilters.countries,r;e?r=i.includes(t)?i.filter(a=>a!==t):[...i,t]:r=i.length===1&&i[0]===t?[]:[t],this._patchFilters({countries:r})}async _rollCountry(){if(!this._dRolling){this._dRolling=!0;try{let t=this._dFilters,i=this._dFullOnly?["mine","mealdb"]:t.sources,r=this._dFacets?.country??{};(!(i.length===t.sources.length&&i.every(p=>t.sources.includes(p)))||!this._dFacets)&&(r=(await this._call("catalog_search",{...this._searchParams({...t,sources:i}),limit:0}))?.facets.country??{});let c=Object.keys(r).filter(p=>r[p]>0);if(!c.length){this._showToast("\u017Baden kraj nie ma da\u0144 przy tych filtrach.");return}let n=qt("rolled",[]),d=c.filter(p=>!n.includes(p)&&!t.countries.includes(p));d.length||(d=c.length>1?c.filter(p=>p!==n[0]):c);let g=d[Math.floor(Math.random()*d.length)];Wt("rolled",[g,...n.filter(p=>p!==g)].slice(0,fi)),this._dRolled=g,this._patchFilters({countries:[g],sources:i}),this._dFocus={code:g,seq:(this._dFocus?.seq??0)+1}}catch(t){this._showToast(`Nie uda\u0142o si\u0119 wylosowa\u0107: ${$(t)}`)}finally{this._dRolling=!1}}}async _rollDish(){try{let e=(await this._call("catalog_search",{...this._searchParams(),sort:"random",seed:Math.floor(Math.random()*2147483648),offset:0,limit:1}))?.items[0];e?this._openDish(e):this._showToast("Nic nie pasuje do filtr\xF3w.")}catch(t){this._showToast(`Nie uda\u0142o si\u0119 wylosowa\u0107: ${$(t)}`)}}_toggleMap(){this._dMapOpen=!this._dMapOpen,Wt("mapOpen",this._dMapOpen)}_renderMapSection(){let t=this._dFacets?.country??{};return l`
      <div class="map-bar">
        <button class="map-toggle" aria-expanded=${this._dMapOpen} @click=${()=>this._toggleMap()}>
          ${f($i,18,2)}
          <span>Mapa kuchni</span>
          ${f(this._dMapOpen?ki:wi,16,2.4)}
        </button>
        <label class="full-only" title="Losuj tylko kraje, które mają pełne przepisy">
          <input
            type="checkbox"
            .checked=${this._dFullOnly}
            @change=${e=>{this._dFullOnly=e.target.checked,Wt("fullOnly",this._dFullOnly)}}
          />
          tylko pełne przepisy
        </label>
        <button class="btn primary roll-btn" ?disabled=${this._dRolling} @click=${()=>this._rollCountry()}>
          🎲 Losuj kraj
        </button>
      </div>
      ${this._dMapOpen?l`<meal-planner-world-map
              .counts=${t}
              .selected=${this._dFilters.countries}
              .zoomTarget=${this._dFocus}
              @country-click=${e=>this._pickCountry(e.detail.code,e.detail.add)}
            ></meal-planner-world-map>
            <div class="sub map-hint">
              ${_i?"Im ciemniejszy kraj, tym wi\u0119cej da\u0144. Dotknij kraj, aby je pokaza\u0107; dwa palce przybli\u017Caj\u0105.":"Im ciemniejszy kraj, tym wi\u0119cej da\u0144. Kliknij kraj, aby je pokaza\u0107; Shift + klik dodaje kolejny. Ctrl + k\xF3\u0142ko przybli\u017Ca."}
            </div>`:h}
      ${this._renderCountryStrip(t)}
      ${this._renderRollBanner()}
    `}_renderCountryStrip(t){let e=this._dFilters.countries,i=Object.entries(t).filter(([a,c])=>c>0&&!e.includes(a)).sort((a,c)=>c[1]-a[1]||q(a[0]).localeCompare(q(c[0]),"pl"));if(!i.length&&!e.length)return h;let r=this._dAllCountries?i:i.slice(0,Me);return l`<div class=${b({"chips country-strip":!0,wrap:this._dAllCountries})}>
      ${e.map(a=>this._facetChip(S(a),t[a]??0,!0,()=>this._pickCountry(a,!0)))}
      ${r.map(([a,c])=>this._facetChip(S(a),c,!1,()=>this._pickCountry(a)))}
      ${i.length>Me?l`<button class="link-btn strip-more" @click=${()=>this._dAllCountries=!this._dAllCountries}>
            ${this._dAllCountries?"mniej":`wszystkie kraje (${i.length+e.length})`}
          </button>`:h}
    </div>`}_renderRollBanner(){let t=this._dRolled,e=this._dFilters;if(!t||e.countries.length!==1||e.countries[0]!==t)return h;let i=this._dTotal;return l`<div class="roll-banner" role="status">
      <span class="roll-flag" aria-hidden="true">${it(t)}</span>
      <div class="roll-text">
        <div class="roll-title">Wylosowano: ${q(t)}</div>
        <div class="sub">
          ${this._dLoading?"Szukam da\u0144\u2026":`${i} ${k(i,"danie","dania","da\u0144")} do odkrycia`}
        </div>
      </div>
      <button class="btn secondary roll-dish" ?disabled=${!i} @click=${()=>this._rollDish()}>
        Losuj danie
      </button>
      <button class="link-btn" ?disabled=${this._dRolling} @click=${()=>this._rollCountry()}>
        Jeszcze raz
      </button>
    </div>`}_clearFilters(){let{sort:t,seed:e}=this._dFilters;this._dFilters={...De(),sort:t,seed:e},this._dIncludeDraft="",this._dExcludeDraft="",this._queueDiscover(0)}_queueDiscover(t=250){clearTimeout(this._dTimer),this._dTimer=window.setTimeout(()=>void this._searchDiscover(),t)}_catalogBusy(t){return Object.values(t.sources).some(e=>e.refreshing&&e.count===0)}_searchParams(t=this._dFilters){let e=this._dQuery.trim();return{query:e,countries:t.countries,tags:t.tags,sources:t.sources,include:t.include,exclude:t.exclude,...t.maxMinutes?{max_minutes:t.maxMinutes}:{},sort:t.sort==="default"&&!e?"random":t.sort,seed:t.seed}}async _searchDiscover(t=!1){if(!this.hass)return;clearTimeout(this._dTimer);let e=++this._dSeq;this._dLoading=!0,this._dRecipeCount=this._state.recipes.length;try{let i=await this._call("catalog_search",{...this._searchParams(),offset:t?this._dItems.length:0,limit:vi});if(!i||e!==this._dSeq)return;this._dItems=t?[...this._dItems,...i.items]:i.items,this._dTotal=i.total,this._dFacets=i.facets,this._dStatus=i.status,this._dError="",this._catalogBusy(i.status)&&this._tab==="discover"&&(this._dTimer=window.setTimeout(()=>void this._searchDiscover(),5e3))}catch(i){e===this._dSeq&&(this._dError=$(i))}finally{e===this._dSeq&&(this._dLoading=!1)}}async _retryCatalog(){try{await this._call("catalog_refresh",{force:!0})}catch(t){this._showToast(`Nie uda\u0142o si\u0119: ${$(t)}`)}this._queueDiscover(1e3)}_renderDiscover(){let t=this._dActiveCount;return l`
      <div class="discover-bar">
        <div class="search">
          ${Vt}
          <input
            placeholder="Szukaj dań, składników, kuchni…"
            aria-label="Szukaj w katalogu dań"
            .value=${this._dQuery}
            @input=${e=>{this._dQuery=e.target.value,this._queueDiscover()}}
          />
          ${this._dQuery?l`<button
                class="icon-btn"
                aria-label="Wyczyść wyszukiwanie"
                @click=${()=>{this._dQuery="",this._queueDiscover(0)}}
              >
                ${f(T,14,2.4)}
              </button>`:h}
        </div>
        <button
          class=${b({"filter-toggle":!0,active:this._dFiltersOpen})}
          aria-expanded=${this._dFiltersOpen}
          @click=${()=>this._dFiltersOpen=!this._dFiltersOpen}
        >
          ${f(xi,18,2.4)}
          <span>Filtry</span>
          ${t?l`<span class="count-badge">${t}</span>`:h}
        </button>
      </div>
      ${this._renderMapSection()}
      ${this._dFiltersOpen?this._renderDiscoverFilters():this._renderActiveFilters()}
      ${this._renderDiscoverResults()}
    `}_facetChip(t,e,i,r){return l`<button
      class=${b({chip:!0,active:i,"facet-chip":!0})}
      aria-pressed=${i}
      ?disabled=${!i&&!e}
      @click=${r}
    >
      ${t}${e!==void 0?l`<span class="chip-count">${e}</span>`:h}
    </button>`}_removableChip(t,e){return l`<button class="chip active removable" @click=${e}>
      ${t} ${f(T,12,2.8)}
      <span class="visually-hidden">— usuń filtr</span>
    </button>`}_renderDiscoverFilters(){let t=this._dFilters,e=this._dFacets,i=(n,d)=>n.includes(d)?n.filter(g=>g!==d):[...n,d],r=Object.entries(e?.tag??{}),a=this._dAllTags?r:r.filter(([n],d)=>d<Gt||t.tags.includes(n)),c=t.tags.filter(n=>!r.some(([d])=>d===n));return l`<div class="filters">
      <div class="filter-row">
        <span class="filter-label">Źródło</span>
        <div class="chips wrap">
          ${Ie.map(({key:n,label:d})=>this._facetChip(d,e?.source[n]??0,t.sources.includes(n),()=>this._patchFilters({sources:i(t.sources,n)})))}
        </div>
      </div>
      <div class="sub filter-hint">
        Przepisy: pełne przepisy z TheMealDB, po angielsku. Pomysły: dania z Wikidaty — nazwa,
        zdjęcie i opis, bez przepisu.
      </div>

      <div class="filter-row">
        <span class="filter-label">Kraj</span>
        <div class="chips wrap">
          ${t.countries.map(n=>this._removableChip(S(n),()=>this._patchFilters({countries:t.countries.filter(d=>d!==n)})))}
          ${this._countryFilterSelect()}
        </div>
      </div>

      <div class="filter-row">
        <span class="filter-label">Rodzaj</span>
        <div class="chips wrap">
          ${c.map(n=>this._facetChip(Kt(n),0,!0,()=>this._patchFilters({tags:i(t.tags,n)})))}
          ${a.map(([n,d])=>this._facetChip(Kt(n),d,t.tags.includes(n),()=>this._patchFilters({tags:i(t.tags,n)})))}
          ${r.length>Gt?l`<button class="link-btn" @click=${()=>this._dAllTags=!this._dAllTags}>
                ${this._dAllTags?"mniej":`wi\u0119cej (${r.length-Gt})`}
              </button>`:h}
        </div>
      </div>

      <div class="filter-row">
        <span class="filter-label">Składniki</span>
        <div class="ing-filters">
          ${this._termFilter("include","Mam: np. chicken, ry\u017C","\u2713")}
          ${this._termFilter("exclude","Bez: np. mushrooms","\u2715")}
        </div>
      </div>
      <div class="sub filter-hint">
        Składniki w katalogu są po angielsku: chicken, rice, mushrooms. Kilka oddziel przecinkiem.
      </div>

      <div class="filter-row">
        <span class="filter-label">Czas</span>
        <select
          class="input filter-select"
          aria-label="Najdłuższy czas przygotowania"
          @change=${n=>this._patchFilters({maxMinutes:Number(n.target.value)})}
        >
          ${bi.map(n=>l`<option value=${n} ?selected=${t.maxMinutes===n}>
                ${n?`do ${n} min`:"dowolny"}
              </option>`)}
        </select>
        <span class="filter-label">Kolejność</span>
        <select
          class="input filter-select"
          aria-label="Kolejność wyników"
          @change=${n=>this._patchFilters({sort:n.target.value})}
        >
          <option value="default" ?selected=${t.sort==="default"}>domyślna</option>
          <option value="title" ?selected=${t.sort==="title"}>A–Z</option>
          <option value="random" ?selected=${t.sort==="random"}>losowa</option>
        </select>
        <button
          class="icon-btn"
          title="Przetasuj"
          aria-label="Przetasuj wyniki"
          @click=${()=>this._patchFilters({sort:"random",seed:Math.floor(Math.random()*2**31)})}
        >
          ${f(Si,18,2.2)}
        </button>
      </div>
      ${t.maxMinutes?l`<div class="sub filter-hint">
            Katalog nie podaje czasu, więc ten filtr zostawia tylko Twoje przepisy.
          </div>`:h}
      ${this._dActiveCount?l`<button class="link-btn" @click=${()=>this._clearFilters()}>Wyczyść filtry</button>`:h}
    </div>`}_renderActiveFilters(){let t=this._dFilters;if(!this._dActiveCount)return h;let e=(i,r)=>()=>this._patchFilters({[i]:t[i].filter(a=>a!==r)});return l`<div class="chips active-filters">
      ${t.sources.map(i=>this._removableChip(Ie.find(r=>r.key===i)?.label??i,e("sources",i)))}
      ${t.countries.map(i=>this._removableChip(S(i),e("countries",i)))}
      ${t.tags.map(i=>this._removableChip(Kt(i),e("tags",i)))}
      ${t.include.map(i=>this._removableChip(`\u2713 ${i}`,e("include",i)))}
      ${t.exclude.map(i=>this._removableChip(`\u2715 ${i}`,e("exclude",i)))}
      ${t.maxMinutes?this._removableChip(`do ${t.maxMinutes} min`,()=>this._patchFilters({maxMinutes:0})):h}
    </div>`}_countryFilterSelect(){let t=this._dFacets?.country??{},e=Ht().filter(i=>t[i.code]&&!this._dFilters.countries.includes(i.code));return l`<select
      class="input filter-select country-filter"
      aria-label="Dodaj kraj do filtra"
      ?disabled=${!e.length}
      @change=${i=>{let r=i.target,a=r.value;r.value="",a&&this._patchFilters({countries:[...this._dFilters.countries,a]})}}
    >
      <option value="" selected>+ kraj${e.length?` (${e.length})`:""}</option>
      ${e.map(i=>l`<option value=${i.code}>${it(i.code)} ${i.name} (${t[i.code]})</option>`)}
    </select>`}_termFilter(t,e,i){let r=this._dFilters[t],a=t==="include"?"_dIncludeDraft":"_dExcludeDraft",c=n=>{let d=n.value.split(",").map(g=>g.trim().toLowerCase()).filter(g=>g&&!r.includes(g));this[a]="",n.value="",d.length&&this._patchFilters({[t]:[...r,...d]})};return l`<div class="term-filter">
      <input
        class="input"
        placeholder=${e}
        aria-label=${t==="include"?"Sk\u0142adniki, kt\xF3re masz":"Sk\u0142adniki, kt\xF3rych nie chcesz"}
        .value=${this[a]}
        @input=${n=>this[a]=n.target.value}
        @change=${n=>c(n.target)}
      />
      ${r.map(n=>this._removableChip(`${i} ${n}`,()=>this._patchFilters({[t]:r.filter(d=>d!==n)})))}
    </div>`}_renderDiscoverResults(){let t=this._dStatus,e=t?Object.values(t.sources):[],i=!!t&&this._catalogBusy(t),r=!!t&&!i&&e.every(g=>!g.count)&&e.some(g=>g.error),a=this._dItems,c=this._dTotal,n=new Set(this._state.recipes.map(g=>g.origin?.ref).filter(Boolean)),d=h;if(this._dError)d=l`<div class="notice error">
        Wyszukiwanie nie powiodło się: ${this._dError}
        <button class="link-btn" @click=${()=>this._queueDiscover(0)}>Spróbuj ponownie</button>
      </div>`;else if(i)d=l`<div class="notice">
        Pobieram katalog przepisów — za pierwszym razem trwa to około minuty. Lista uzupełni się sama.
      </div>`;else if(r){let g=e.find(p=>p.error)?.error??"";d=l`<div class="notice error">
        Nie udało się pobrać katalogu: ${g}. Widać tylko Twoje przepisy.
        <button class="link-btn" @click=${()=>this._retryCatalog()}>Spróbuj ponownie</button>
      </div>`}return a.length?l`
      ${d}
      <div class="results-head">
        <span class="sub">${c} ${k(c,"danie","dania","da\u0144")}</span>
        ${this._dLoading?l`<span class="sub">Szukam…</span>`:h}
      </div>
      <div class="dish-grid">${a.map(g=>this._renderDishCard(g,n.has(g.ref)))}</div>
      ${a.length<c?l`<button
            class="btn secondary block"
            ?disabled=${this._dLoading}
            @click=${()=>this._searchDiscover(!0)}
          >
            Pokaż więcej (${a.length} z ${c})
          </button>`:h}
    `:l`${d}
        <div class="empty">
          ${this._dLoading||this._dFacets===null?"Szukam\u2026":l`Nic nie pasuje.
                ${this._dActiveCount?l`<br /><button class="link-btn" @click=${()=>this._clearFilters()}>
                        Wyczyść filtry
                      </button>`:h}`}
        </div>`}_countriesLabel(t){if(!t.length)return"";let e=t.slice(0,2).map(i=>S(i)).join(", ");return t.length>2?`${e} +${t.length-2}`:e}_catalogThumb(t){return t.thumb?l`<img class="photo" src=${t.thumb} alt="" loading="lazy" referrerpolicy="no-referrer" />`:this._photo(t.photo||void 0,t.ref,"")}_renderDishCard(t,e){let i=[this._countriesLabel(t.countries),t.minutes?`${t.minutes} min`:""].filter(Boolean).join(" \xB7 ");return l`
      <div
        class="dish-card"
        role="button"
        tabindex="0"
        aria-label=${t.title}
        @click=${()=>this._openDish(t)}
        @keydown=${r=>r.key==="Enter"&&this._openDish(t)}
      >
        <div class="dish-photo">
          ${this._catalogThumb(t)}
          <span class=${b({badge:!0,[t.source]:!0,copied:e})}>
            ${e?"\u2713 w Twoich":Le[t.source]}
          </span>
        </div>
        <div class="dish-body">
          <div class="dish-title">${t.title}</div>
          ${t.title_en?l`<div class="sub dish-en">${t.title_en}</div>`:h}
          ${i?l`<div class="sub dish-meta">${i}</div>`:h}
          ${t.tags.length?l`<div class="tags">${t.tags.slice(0,2).map(r=>this._tagPill(r))}</div>`:h}
        </div>
        ${t.has_recipe?l`<button
              class="dish-plan"
              aria-label=${`Dodaj \u201E${t.title}\u201D do planu`}
              @click=${r=>{r.stopPropagation(),this._placeDish(t)}}
            >
              ${f(W,15,2.8)} Do planu
            </button>`:h}
      </div>
    `}_copyOf(t){return this._state.recipes.find(e=>e.origin?.ref===t)}_openDish(t){if(t.source==="mine"){let e=t.recipe_id?E(this._state,t.recipe_id):void 0;e&&this._openDetail(e);return}this._sheet={kind:"dish",item:t},this._dishError="",this._dish?.ref!==t.ref&&(this._dish=null,this._loadDish(t.ref))}async _loadDish(t){try{let e=await this._call("catalog_get",{ref:t});this._sheet?.kind==="dish"&&this._sheet.item.ref===t&&(this._dish=e)}catch(e){this._sheet?.kind==="dish"&&this._sheet.item.ref===t&&(this._dishError=$(e))}}_placeDish(t){let e=t.source==="mine"&&t.recipe_id?E(this._state,t.recipe_id):this._copyOf(t.ref);e?(this._detailServings=e.servings,this._sheet={kind:"place",recipeId:e.id}):this._sheet={kind:"placeCatalog",item:t}}async _saveDish(t){if(!this._adoptingRef){this._adoptingRef=t.ref;try{let e=await this._call("catalog_adopt",{ref:t.ref}),i=e.created?`Zapisano \u201E${t.title}\u201D w Twoich przepisach`:`\u201E${t.title}\u201D ju\u017C jest w Twoich przepisach`;this._showToast(e.warnings.length?`${i}. ${e.warnings[0]}`:i);let r=E(this._state,e.recipe_id);r&&this._openDetail(r)}catch(e){this._showToast(`Nie uda\u0142o si\u0119 zapisa\u0107: ${$(e)}`)}finally{this._adoptingRef=""}}}_newRecipeFromIdea(t){this._discardDraftPhotos(),this._draft={...yt(),title:t.title,country:t.countries[0]??""},this._resetImport(),this._sheet={kind:"add"}}_renderDishSheet(t){let e=this._dish?.ref===t.ref?this._dish:null,i=e?.image?t.source==="wikidata"?`${e.image}?width=900`:e.image:t.thumb,r;return this._dishError?r=l`<div class="empty">Nie udało się wczytać: ${this._dishError}</div>`:e?r=e.has_recipe?this._renderDishRecipe(t,e):this._renderDishIdea(t,e):r=l`<div class="empty">Wczytuję…</div>`,l`
      <div class="sheet tall" role="dialog" aria-label=${t.title}>
        <div class="gallery">
          ${i?l`<img class="photo" src=${i} alt=${t.title} referrerpolicy="no-referrer" />`:this._photo(void 0,t.ref,t.title)}
          <button class="round-btn close" aria-label="Zamknij" @click=${this._closeSheet}>
            ${f(T,18,2.6)}
          </button>
        </div>
        <div class="sheet-body">
          <div class="detail-title">${t.title}</div>
          ${t.title_en?l`<div class="sub">${t.title_en}</div>`:h}
          <div class="dish-origin">
            ${t.countries.map(a=>l`<span class="origin-chip">${S(a)}</span>`)}
            <span class=${b({badge:!0,inline:!0,[t.source]:!0})}>
              ${Le[t.source]}
            </span>
          </div>
          ${t.tags.length?l`<div class="tags">${t.tags.map(a=>this._tagPill(a))}</div>`:h}
          ${r}
        </div>
      </div>
    `}_renderDishRecipe(t,e){let i=this._copyOf(t.ref),r=this._adoptingRef===t.ref,c=[["TheMealDB",`https://www.themealdb.com/meal/${t.ref.split(":")[1]}`]];return e.youtube&&c.push(["Film (YouTube)",e.youtube]),e.source_url&&c.push(["Strona autora",e.source_url]),l`
      <div class="notice">
        ${i?l`Ten przepis jest już w Twoich przepisach.`:l`Przepis z TheMealDB, po angielsku. Po zapisaniu możesz go edytować jak własny.`}
      </div>

      ${e.lines?.length?l`
            <div class="field-label">Składniki</div>
            ${e.lines.map(n=>l`<div class="ing-row">
                <span class="ing-name">${n.name}</span>
                <span class="ing-qty">${n.measure}</span>
              </div>`)}
          `:h}
      ${e.steps?.length?l`
            <div class="field-label">Kroki</div>
            ${e.steps.map((n,d)=>l`<div class="step-row">
                <span class="step-num">${d+1}</span>
                <span class="step-text">${n}</span>
              </div>`)}
          `:h}

      <div class="dish-links">
        ${c.map(([n,d])=>l`<a class="link-btn" href=${d} target="_blank" rel="noopener noreferrer">${n} ↗</a>`)}
      </div>

      <div class="sheet-actions">
        ${i?l`<button class="btn secondary" @click=${()=>this._openDetail(i)}>
              Otwórz w moich
            </button>`:l`<button class="btn secondary" ?disabled=${r} @click=${()=>this._saveDish(t)}>
              ${r?"Zapisuj\u0119\u2026":"Zapisz w moich"}
            </button>`}
        <button class="btn primary" ?disabled=${r} @click=${()=>this._placeDish(t)}>
          Dodaj do planu
        </button>
      </div>
    `}_renderDishIdea(t,e){let i=`https://www.google.com/search?q=${encodeURIComponent(`${t.title} przepis`)}`;return l`
      ${e.description?l`<p class="dish-desc">${e.description}</p>`:h}
      <div class="notice">
        To pomysł na danie, bez przepisu. Znajdź przepis w sieci i wklej jego link w „Dodaj przepis” —
        składniki i kroki wczytają się same.
      </div>
      <div class="dish-links">
        ${e.wiki_url?l`<a class="link-btn" href=${e.wiki_url} target="_blank" rel="noopener noreferrer"
              >Wikipedia ↗</a
            >`:h}
        <a class="link-btn" href=${i} target="_blank" rel="noopener noreferrer"
          >Szukaj przepisu w sieci ↗</a
        >
      </div>
      <div class="sheet-actions">
        <button class="btn primary" @click=${()=>this._newRecipeFromIdea(t)}>Dodaj przepis</button>
      </div>
    `}_renderPlanner(){return l`
      <div class="section-title">Ten tydzień</div>
      <div class="section-sub">
        Kliknij pole, aby zaplanować posiłek. Gdy plan jest gotowy, przejdź do zakładki Zakupy.
      </div>
      <div class="planner">
        ${this._week.map((t,e)=>l`
            <div class="day-card">
              <div class="day-head">
                <span class="day-label">${ft(t,e)}</span>
                <span class="day-date">${Ut(t)}</span>
              </div>
              <div class="day-slots">
                ${It.map(i=>this._renderSlot(t,i))}
              </div>
            </div>
          `)}
      </div>
    `}_renderSlot(t,e){let i=Ft(this._state,t,e),r=i?E(this._state,i.recipe_id):void 0;return l`
      <div class="slot">
        <span class="slot-name">${bt[e]??e}</span>
        ${i?l`<div
              class="slot-chip"
              role="button"
              tabindex="0"
              @click=${()=>r&&this._openDetail(r)}
            >
              <span
                class="slot-thumb"
                style=${M({background:P(i.recipe_id)})}
              ></span>
              <span class="slot-title">${r?r.title:"(usuni\u0119ty przepis)"}</span>
              <span class="slot-servings">${i.servings}×</span>
              <button
                class="icon-btn"
                title="Usuń z planu"
                aria-label="Usuń z planu"
                @click=${a=>{a.stopPropagation(),this._call("remove_plan",{entry_id:i.id}),this._showToast(`Usuni\u0119to ${r?`\u201E${r.title}\u201D`:"posi\u0142ek"} (${(bt[e]??e).toLowerCase()})`)}}
              >
                ${f(Yt,15,2.4)}
              </button>
            </div>`:l`<button
              class="slot-add"
              @click=${()=>{this._pickerQuery="",this._pickerTag="",this._pickerCatalog=[],this._sheet={kind:"pick",date:t,slot:e},this._searchPickerCatalog()}}
            >
              + Dodaj posiłek
            </button>`}
      </div>
    `}async _loadAggregate(){if(this.hass)try{let t=await this._call("aggregate",{start_date:this._week[0],end_date:this._week[6]});this._items=t.items}catch{this._items=[]}}_renderShopping(){if(!this._items.length)return l`<div class="section-title">Zakupy z planu</div>
        <div class="empty">
          Na ten tydzień nic jeszcze nie zaplanowano.<br />Dodaj posiłki w zakładce Plan, a powstanie lista.
        </div>`;let t=new Set(this._activeChecked),e=[...new Set(this._items.map(r=>r.category))],i=this._state.plan.filter(r=>r.date>=this._week[0]&&r.date<=this._week[6]).length;return l`
      <div class="section-title">Zakupy z planu</div>
      <div class="section-sub">
        Składniki: ${this._items.length}, zaplanowane posiłki: ${i}.
        Odhacz to, co już masz.
      </div>

      ${e.map(r=>{let a=this._items.filter(c=>c.category===r);return l`
          <div class="group-head">
            <span class="dot" style=${M({background:P(r)})}></span>
            <span class="group-name">${r||"Bez kategorii"}</span>
            <span class="group-count">${a.length}</span>
          </div>
          ${a.map(c=>this._renderShoppingRow(c,t.has(c.key)))}
        `})}
      <div class="export-spacer"></div>
    `}_renderShoppingRow(t,e){return l`
      <div
        class="item-row"
        role="checkbox"
        aria-checked=${e}
        tabindex="0"
        @click=${()=>this._toggleChecked(t.key)}
        @keydown=${i=>i.key==="Enter"&&this._toggleChecked(t.key)}
      >
        <span class=${b({checkbox:!0,checked:e})}>
          ${e?f(Ti,13,2.6):h}
        </span>
        <div class="item-main">
          <div class=${b({"item-name":!0,struck:e})}>${t.name}</div>
          <div class="item-for">do: ${t.sources.join(", ")}</div>
        </div>
        <div class="item-qty">${ze(t)}</div>
      </div>
    `}_toggleChecked(t){this._checked=this._checked.includes(t)?this._checked.filter(e=>e!==t):[...this._checked,t]}_renderExportBar(){let t=this._activeChecked,e=this._items.length-t.length;return l`
      <div class="export-bar">
        <div class="export-text">
          <div class="export-count">
            Eksportuj pozycje: ${e}
          </div>
          <div class="sub">do Zakupów · „${Zt}”</div>
        </div>
        <button
          class="btn primary"
          ?disabled=${!e||this._exporting}
          @click=${this._export}
        >
          ${this._exporting?"Eksportowanie\u2026":"Eksportuj"}
        </button>
      </div>
    `}_renderSheet(){switch(this._sheet?.kind){case"detail":return this._renderDetailSheet();case"pick":return this._renderPickerSheet(this._sheet.date,this._sheet.slot);case"place":return this._renderPlaceSheet();case"placeCatalog":return this._renderPlaceCatalogSheet(this._sheet.item);case"dish":return this._renderDishSheet(this._sheet.item);case"add":return this._renderAddSheet();case"cook":return this._renderCookMode();case"settings":return this._renderSettingsSheet();default:return h}}_grabber(){return l`<div class="grabber"></div>`}_openSettings(){this._newTag="",this._editingTag=null,this._sheet={kind:"settings"}}async _tagOp(t,e){try{return await t,e&&this._showToast(e),!0}catch(i){return this._showToast($(i)||"Nie uda\u0142o si\u0119"),!1}}_renderSettingsSheet(){let t=this._state.tags;return l`
      <div class="sheet" role="dialog" aria-label="Zarządzaj tagami">
        ${this._grabber()}
        <div class="sheet-head">
          <div class="sheet-head-text">
            <div class="sheet-title">Tagi</div>
            <div class="sub">
              Nowa nazwa tagu trafia do wszystkich przepisów. Tagu w użyciu nie można usunąć.
            </div>
          </div>
          <button class="icon-btn" aria-label="Zamknij" @click=${this._closeSheet}>
            ${f(T,20,2.4)}
          </button>
        </div>

        <div class="new-tag">
          <input
            class="input"
            placeholder="Nowy tag…"
            aria-label="Nazwa nowego tagu"
            .value=${this._newTag}
            @input=${e=>this._newTag=e.target.value}
            @keydown=${e=>e.key==="Enter"&&this._addTag()}
          />
          <button class="btn primary" ?disabled=${!this._newTag.trim()} @click=${this._addTag}>
            Dodaj
          </button>
        </div>

        ${t.length===0?l`<div class="empty">Nie ma jeszcze tagów.</div>`:l`<div class="tag-list">${t.map(e=>this._renderTagRow(e))}</div>`}
      </div>
    `}_renderTagRow(t){let e=t.color||P(t.name);return this._editingTag?.name===t.name?l`
        <div class="tag-row editing">
          <input
            class="input"
            aria-label="Nazwa tagu"
            .value=${this._editingTag.draft}
            @input=${i=>this._editingTag={name:t.name,draft:i.target.value}}
            @keydown=${i=>i.key==="Enter"&&this._commitRename(t.name)}
          />
          <div class="swatches">
            ${K.map(i=>l`<button
                class=${b({swatch:!0,on:e.toLowerCase()===i.toLowerCase()})}
                style=${M({background:i})}
                aria-label=${`Kolor ${i}`}
                @click=${()=>this._setTagColor(t.name,i)}
              ></button>`)}
            <button
              class=${b({swatch:!0,auto:!0,on:!t.color})}
              title="Kolor automatyczny"
              aria-label="Kolor automatyczny"
              @click=${()=>this._setTagColor(t.name,"")}
            >
              A
            </button>
          </div>
          <div class="tag-row-actions">
            <button class="link-btn" @click=${()=>this._commitRename(t.name)}>Gotowe</button>
          </div>
        </div>
      `:l`
      <div class="tag-row">
        <span class="tag" style=${M({background:e,color:Bt})}>
          ${t.name}
        </span>
        <span class="sub tag-usage">
          ${t.usage?`${t.usage} ${k(t.usage,"przepis","przepisy","przepis\xF3w")}`:"nieu\u017Cywany"}
        </span>
        <button
          class="icon-btn"
          title="Zmień nazwę lub kolor"
          aria-label=${`Edytuj ${t.name}`}
          @click=${()=>this._editingTag={name:t.name,draft:t.name}}
        >
          ${f(Ei,17,2)}
        </button>
        <button
          class="icon-btn"
          title=${t.usage?"W u\u017Cyciu \u2014 najpierw usu\u0144 go z przepis\xF3w":"Usu\u0144 tag"}
          aria-label=${`Usu\u0144 ${t.name}`}
          ?disabled=${!!t.usage}
          @click=${()=>this._deleteTag(t.name)}
        >
          ${f(Oe,17,2)}
        </button>
      </div>
    `}async _commitRename(t){let e=this._editingTag?.draft.trim()??"";if(!e||e===t){this._editingTag=null;return}await this._tagOp(this._call("update_tag",{name:t,new_name:e}))&&(this._editingTag=null)}async _setTagColor(t,e){await this._tagOp(this._call("update_tag",{name:t,color:e}))}async _deleteTag(t){await this._tagOp(this._call("delete_tag",{name:t}),`Deleted \u201C${t}\u201D`)}_renderDetailSheet(){let t=this._detailRecipe;if(!t)return h;let e=this._detailServings??t.servings,i=t.servings>0?e/t.servings:1,r=t.photos,a=Math.min(this._galleryIndex,Math.max(0,r.length-1)),c=Ee(t);return l`
      <div class="sheet tall" role="dialog" aria-label=${t.title}>
        <div class="gallery">
          ${this._photo(r[a],t.id,t.title)}
          <button class="round-btn close" aria-label="Zamknij" @click=${this._closeSheet}>
            ${f(T,18,2.6)}
          </button>
          ${a>0?l`<button
                class="round-btn nav prev"
                aria-label="Poprzednie zdjęcie"
                @click=${()=>this._galleryIndex=a-1}
              >
                ${f(Ci,18,2.6)}
              </button>`:h}
          ${a<r.length-1?l`<button
                class="round-btn nav next"
                aria-label="Następne zdjęcie"
                @click=${()=>this._galleryIndex=a+1}
              >
                ${f(zi,18,2.6)}
              </button>`:h}
          ${r.length>1?l`<div class="dots">
                ${r.map((n,d)=>l`<span
                    class=${b({dot:!0,on:d===a})}
                    @click=${()=>this._galleryIndex=d}
                  ></span>`)}
              </div>`:h}
        </div>

        <div class="sheet-body">
          <div class="field-head">
            <div class="field-label">Zdjęcia</div>
            <span class="sub">${r.length} ${k(r.length,"zdj\u0119cie","zdj\u0119cia","zdj\u0119\u0107")}</span>
          </div>
          <div class="thumbs">
            ${r.map((n,d)=>l`
                <div class="thumb-wrap">
                  <button
                    class=${b({thumb:!0,on:d===a})}
                    aria-label=${`Poka\u017C zdj\u0119cie ${d+1}`}
                    @click=${()=>this._galleryIndex=d}
                  >
                    ${this._photo(n,t.id,"")}
                  </button>
                  <button
                    class="thumb-remove"
                    aria-label=${`Usu\u0144 zdj\u0119cie ${d+1}`}
                    ?disabled=${this._busy}
                    @click=${()=>this._removePhoto(t,n)}
                  >
                    ${f(T,11,3)}
                  </button>
                </div>
              `)}
            <button class="thumb-add" ?disabled=${this._busy} @click=${()=>this._addPhotos(t)}>
              ${f(W,20,2.4)}
              <span>Dodaj</span>
            </button>
          </div>

          <div class="detail-head">
            <div class="detail-title">${t.title}</div>
            <button
              class="icon-btn"
              title="Usuń przepis"
              aria-label="Usuń przepis"
              @click=${()=>this._deleteRecipe(t)}
            >
              ${f(Oe,20,2)}
            </button>
          </div>
          <div class="tags">${t.tags.map(n=>this._tagPill(n))}</div>
          <div class="country-row">
            <span class="field-label">Kraj</span>
            ${this._countrySelect(t.country??"",n=>void this._call("update_recipe",{recipe_id:t.id,country:n}),"Kraj pochodzenia przepisu")}
          </div>
          ${t.origin?.url?l`<div class="sub">
                Skopiowano z katalogu
                <a href=${t.origin.url} target="_blank" rel="noopener noreferrer">TheMealDB</a>.
              </div>`:h}
          ${t.description?l`<p class="sub">${t.description}</p>`:h}
          <div class="sub time-line">
            przygotowanie ${t.prep_minutes} min · gotowanie ${t.cook_minutes} min
          </div>

          <div class="field-label">Porcje</div>
          <div class="stepper">
            <button
              class="step-btn"
              aria-label="Mniej porcji"
              @click=${()=>this._detailServings=Math.max(1,e-1)}
            >
              ${f(Yt,18,2.4)}
            </button>
            <div class="step-value">${e} ${k(e,"porcja","porcje","porcji")}</div>
            <button
              class="step-btn"
              aria-label="Więcej porcji"
              @click=${()=>this._detailServings=e+1}
            >
              ${f(W,18,2.4)}
            </button>
          </div>

          ${t.ingredients.length?l`
                <div class="field-label">Składniki</div>
                ${t.ingredients.map(n=>l`
                    <div class="ing-row">
                      <span class="dot" style=${M({background:P(n.category)})}></span>
                      <span class="ing-name">
                        ${n.name}${n.optional?l`<span class="sub"> · opcjonalnie</span>`:h}
                      </span>
                      <span class="ing-qty">${Ce(n,i)}</span>
                    </div>
                  `)}
              `:h}

          ${t.steps.length?l`
                <div class="field-label">Kroki</div>
                ${t.steps.map((n,d)=>l`
                    <div class="step-row">
                      <span class="step-num">${d+1}</span>
                      <span class="step-text">${n}</span>
                    </div>
                  `)}
              `:h}

          ${c.length?l`
                <div class="field-label">
                  Wartości odżywcze <span class="label-note">— na porcję</span>
                </div>
                <div class="nutrition">
                  ${c.map(n=>l`<div class="tile">
                      <div class="tile-value">${n.value}</div>
                      <div class="tile-label">${n.label}</div>
                    </div>`)}
                </div>
              `:h}

          <div class="sheet-actions">
            <button
              class="btn secondary"
              @click=${()=>this._sheet={kind:"place",recipeId:t.id}}
            >
              Dodaj do planu
            </button>
            <button
              class="btn primary"
              ?disabled=${!t.steps.length}
              title=${t.steps.length?"":"Ten przepis nie ma krok\xF3w"}
              @click=${()=>this._startCooking(t)}
            >
              Zacznij gotować
            </button>
          </div>
        </div>
      </div>
    `}async _addPhotos(t){if(!this.hass)return;let e=await this._pickFiles(!0);if(e.length){this._busy=!0;try{let i=[];for(let r of e)i.push(await Pt(this.hass,r));await this._call("update_recipe",{recipe_id:t.id,photos:[...t.photos,...i]}),this._galleryIndex=t.photos.length+i.length-1,this._showToast(`Dodano zdj\u0119cia: ${i.length}`)}catch(i){this._showToast(`Wysy\u0142anie nie powiod\u0142o si\u0119: ${$(i)}`)}finally{this._busy=!1}}}async _removePhoto(t,e){this._busy=!0;try{await this._call("update_recipe",{recipe_id:t.id,photos:t.photos.filter(i=>i!==e)}),this._galleryIndex=Math.max(0,Math.min(this._galleryIndex,t.photos.length-2))}finally{this._busy=!1}}async _deleteRecipe(t){let e=this._state.plan.filter(r=>r.recipe_id===t.id).length,i=e?`\u201E${t.title}\u201D jest w planie na ten tydzie\u0144 (posi\u0142ki: ${e}). Usun\u0105\u0107 mimo to?`:`Usun\u0105\u0107 \u201E${t.title}\u201D?`;confirm(i)&&(await this._call("delete_recipe",{recipe_id:t.id}),this._closeSheet(),this._showToast(`Usuni\u0119to \u201E${t.title}\u201D`))}_renderPickerSheet(t,e){let i=this._filtered(this._pickerQuery,this._pickerTag),r=this._week.indexOf(t),a=`${ft(t,r)} \xB7 ${bt[e]??e}`;return l`
      <div class="sheet" role="dialog" aria-label=${`Dodaj: ${a}`}>
        ${this._grabber()}
        <div class="sheet-title">Dodaj: ${a}</div>
        <div class="sub">Wybierz przepis do tego posiłku.</div>

        <div class="search inset">
          ${Vt}
          <input
            placeholder="Szukaj przepisów…"
            aria-label="Szukaj przepisów"
            .value=${this._pickerQuery}
            @input=${c=>{this._pickerQuery=c.target.value,this._queuePickerSearch()}}
          />
          ${this._pickerQuery?l`<button
                class="icon-btn"
                aria-label="Wyczyść wyszukiwanie"
                @click=${()=>{this._pickerQuery="",this._queuePickerSearch()}}
              >
                ${f(T,14,2.4)}
              </button>`:h}
        </div>

        ${this._renderChips(Nt(this._state),this._pickerTag,c=>{this._pickerTag=c,this._queuePickerSearch()})}

        <div class="field-label pick-section">Twoje przepisy</div>
        ${i.length===0?l`<div class="empty">Nic nie pasuje.</div>`:i.map(c=>l`
                <div
                  class="pick-row"
                  role="button"
                  tabindex="0"
                  @click=${()=>this._planRecipe(t,e,c,c.servings)}
                  @keydown=${n=>n.key==="Enter"&&this._planRecipe(t,e,c,c.servings)}
                >
                  <span class="pick-thumb">${this._photo(c.photos[0],c.id,"")}</span>
                  <div class="pick-main">
                    <div class="pick-title">${c.title}</div>
                    <div class="sub">${this._meta(c)}</div>
                    <div class="tags">${c.tags.slice(0,3).map(n=>this._tagPill(n))}</div>
                  </div>
                </div>
              `)}

        ${this._renderPickerCatalog(t,e)}
      </div>
    `}_renderPickerCatalog(t,e){let i=this._pickerCatalog,r=this._pickerQuery.trim(),a;return this._catalogDownloading&&!i.length?a=l`<div class="empty">
        Pobieram katalog przepisów — za pierwszym razem trwa to około minuty…
      </div>`:this._pickerCatalogLoading&&!i.length?a=l`<div class="empty">Szukam w katalogu…</div>`:i.length?a=i.map(c=>this._renderCatalogPickRow(t,e,c)):a=l`<div class="empty">Nic w katalogu.</div>`,l`
      <div class="field-head pick-section">
        <div class="field-label">Z katalogu</div>
        <span class="sub">
          ${r?`${this._pickerCatalogTotal} ${k(this._pickerCatalogTotal,"przepis","przepisy","przepis\xF3w")}`:"losowe propozycje na dzi\u015B"}
        </span>
      </div>
      <div class="sub pick-hint">
        Wybrany przepis skopiuje się do Twoich przepisów, a potem trafi do planu.
      </div>
      ${a}
    `}_renderCatalogPickRow(t,e,i){let r=this._adoptingRef===i.ref,a=[S(i.countries[0]),"TheMealDB"].filter(Boolean).join(" \xB7 ");return l`
      <div
        class=${b({"pick-row":!0,busy:r,locked:!!this._adoptingRef&&!r})}
        role="button"
        tabindex="0"
        aria-busy=${r}
        @click=${()=>this._planCatalog(t,e,i)}
        @keydown=${c=>c.key==="Enter"&&this._planCatalog(t,e,i)}
      >
        <span class="pick-thumb">${this._catalogThumb(i)}</span>
        <div class="pick-main">
          <div class="pick-title">${i.title}</div>
          <div class="sub">${a}</div>
          <div class="tags">${i.tags.slice(0,3).map(c=>this._tagPill(c))}</div>
        </div>
        ${r?l`<span class="sub">Kopiuję…</span>`:h}
      </div>
    `}_queuePickerSearch(){clearTimeout(this._pickerTimer),this._pickerTimer=window.setTimeout(()=>void this._searchPickerCatalog(),250)}async _searchPickerCatalog(){if(this._sheet?.kind!=="pick")return;let t=++this._pickerSeq,e=this._pickerQuery.trim();this._pickerCatalogLoading=!0;try{let i=await this._call("catalog_search",{query:e,sources:["mealdb"],tags:this._pickerTag?[this._pickerTag]:[],sort:e?"default":"random",seed:Math.floor(Date.now()/864e5),limit:12});if(!i||t!==this._pickerSeq)return;let r=new Set(this._state.recipes.map(c=>c.origin?.ref).filter(Boolean));this._pickerCatalog=i.items.filter(c=>!r.has(c.ref)),this._pickerCatalogTotal=i.total;let a=i.status.sources.mealdb;this._catalogDownloading=a.refreshing&&a.count===0,this._catalogDownloading&&(clearTimeout(this._pickerTimer),this._pickerTimer=window.setTimeout(()=>void this._searchPickerCatalog(),5e3))}catch{t===this._pickerSeq&&(this._pickerCatalog=[])}finally{t===this._pickerSeq&&(this._pickerCatalogLoading=!1)}}async _planCatalog(t,e,i){if(!this._adoptingRef){this._adoptingRef=i.ref;try{let r=await this._call("catalog_adopt",{ref:i.ref}),a=E(this._state,r.recipe_id);await this._call("set_plan",{date:t,slot:e,recipe_id:r.recipe_id,servings:a?.servings??4}),this._sheet=null;let c=r.created?`Skopiowano \u201E${i.title}\u201D do przepis\xF3w i dodano do planu`:`Dodano \u201E${i.title}\u201D do planu`;this._showToast(r.warnings.length?`${c}. ${r.warnings[0]}`:c)}catch(r){this._showToast(`Nie uda\u0142o si\u0119 doda\u0107: ${$(r)}`)}finally{this._adoptingRef=""}}}_renderPlaceSheet(){let t=this._detailRecipe;if(!t)return h;let e=this._detailServings??t.servings;return l`
      <div class="sheet" role="dialog" aria-label="Dodaj do planu">
        ${this._grabber()}
        <div class="sheet-title">Dodaj „${t.title}” do planu</div>
        <div class="sub">Wybierz dzień i posiłek. Liczba porcji: ${e}.</div>

        ${this._renderWeekSlots((i,r)=>this._planRecipe(i,r,t,e))}
      </div>
    `}_renderPlaceCatalogSheet(t){let e=this._adoptingRef===t.ref;return l`
      <div class="sheet" role="dialog" aria-label="Dodaj do planu" aria-busy=${e}>
        ${this._grabber()}
        <div class="sheet-title">Dodaj „${t.title}” do planu</div>
        <div class="sub">
          ${e?"Kopiuj\u0119 przepis do Twoich i dodaj\u0119 do planu\u2026":"Wybierz dzie\u0144 i posi\u0142ek. Przepis skopiuje si\u0119 do Twoich przepis\xF3w (4 porcje)."}
        </div>
        ${this._renderWeekSlots((i,r)=>this._planCatalog(i,r,t),e)}
      </div>
    `}_renderWeekSlots(t,e=!1){return l`<div class="place-grid">
      ${this._week.map((i,r)=>l`
          <div class="place-row">
            <div class="place-day">
              <span class="day-label">${ft(i,r)}</span>
              <span class="day-date">${Ut(i)}</span>
            </div>
            <div class="place-slots">
              ${It.map(a=>{let c=Ft(this._state,i,a);return l`<button
                  class=${b({"place-slot":!0,taken:!!c})}
                  title=${c?"Zast\u0105pi to, co jest tu zaplanowane":""}
                  ?disabled=${e}
                  @click=${()=>t(i,a)}
                >
                  ${bt[a]??a}
                </button>`})}
            </div>
          </div>
        `)}
    </div>`}async _planRecipe(t,e,i,r){await this._call("set_plan",{date:t,slot:e,recipe_id:i.id,servings:r}),this._sheet=null,this._showToast(`Dodano \u201E${i.title}\u201D do planu`)}_renderImportBar(){let t=!!this._importUrl.trim()&&!this._importing&&!this._busy;return l`
      <div class="import">
        <div class="import-row">
          <input
            class="input"
            type="url"
            inputmode="url"
            placeholder="Wklej adres przepisu…"
            aria-label="Adres przepisu do importu"
            .value=${this._importUrl}
            ?disabled=${this._importing}
            @input=${e=>this._importUrl=e.target.value}
            @keydown=${e=>e.key==="Enter"&&t&&void this._runImport()}
          />
          <button class="btn" ?disabled=${!t} @click=${this._runImport}>
            ${this._importing?"Importowanie\u2026":"Importuj"}
          </button>
        </div>

        ${this._importSource?l`<div class="sub">
              Odczytano ze strony: ${yi[this._importSource]??this._importSource}${this._importUsedAi&&this._importSource!=="ai"?", poprawione przez AI":""}. Sprawdź przed zapisaniem.
            </div>`:h}
        ${this._importWarnings.length?l`<ul class="warnings">
              ${this._importWarnings.map(e=>l`<li>${e}</li>`)}
            </ul>`:h}
      </div>
    `}_renderAddSheet(){let t=this._draft,e=!!t.title.trim()&&!this._busy,i=t.photos.length+t.importedPhotos.length,r=this._state.tags.map(n=>n.name),a=new Set(r.map(n=>n.toLowerCase())),c=[...r,...t.tags.filter(n=>!a.has(n.toLowerCase()))];return l`
      <div class="sheet tall" role="dialog" aria-label="Dodaj przepis">
        ${this._grabber()}
        <div class="sheet-body">
          <div class="sheet-title">Dodaj przepis</div>

          ${this._renderImportBar()}

          <input
            class="input"
            placeholder="Tytuł…"
            aria-label="Tytuł przepisu"
            .value=${t.title}
            @input=${n=>this._patchDraft({title:n.target.value})}
          />

          <div class="field-label">Kraj pochodzenia</div>
          ${this._countrySelect(t.country,n=>this._patchDraft({country:n}),"Kraj pochodzenia przepisu")}

          <div class="field-head">
            <div class="field-label">Zdjęcia</div>
            <span class="sub">${i} ${k(i,"zdj\u0119cie","zdj\u0119cia","zdj\u0119\u0107")}</span>
          </div>
          <div class="thumbs">
            ${t.importedPhotos.map((n,d)=>l`
                <div class="thumb-wrap">
                  <div class="thumb">${this._photo(n,n,"")}</div>
                  <button
                    class="thumb-remove"
                    aria-label=${`Usu\u0144 zaimportowane zdj\u0119cie ${d+1}`}
                    @click=${()=>this._removeImportedPhoto(d)}
                  >
                    ${f(T,11,3)}
                  </button>
                </div>
              `)}
            ${t.photos.map((n,d)=>l`
                <div class="thumb-wrap">
                  <div class="thumb"><img class="photo" src=${n.url} alt="" /></div>
                  <button
                    class="thumb-remove"
                    aria-label=${`Usu\u0144 zdj\u0119cie ${d+1}`}
                    @click=${()=>this._removeDraftPhoto(d)}
                  >
                    ${f(T,11,3)}
                  </button>
                </div>
              `)}
            <button class="thumb-add" @click=${this._addDraftPhotos}>
              ${f(W,20,2.4)}
              <span>Dodaj</span>
            </button>
          </div>

          <div class="field-label">Tagi</div>
          <div class="chips wrap">
            ${c.length===0?l`<span class="sub">Nie ma jeszcze tagów — dodaj je w ustawieniach.</span>`:c.map(n=>l`<button
                    class=${b({chip:!0,active:t.tags.includes(n)})}
                    @click=${()=>this._patchDraft({tags:t.tags.includes(n)?t.tags.filter(d=>d!==n):[...t.tags,n]})}
                  >
                    ${n}
                  </button>`)}
          </div>

          <div class="field-label">Porcje</div>
          <div class="stepper">
            <button
              class="step-btn"
              aria-label="Mniej porcji"
              @click=${()=>this._patchDraft({servings:Math.max(1,t.servings-1)})}
            >
              ${f(Yt,18,2.4)}
            </button>
            <div class="step-value">${t.servings}</div>
            <button
              class="step-btn"
              aria-label="Więcej porcji"
              @click=${()=>this._patchDraft({servings:t.servings+1})}
            >
              ${f(W,18,2.4)}
            </button>
          </div>

          <div class="field-label">Składniki</div>
          ${t.ingredients.map((n,d)=>l`
              <div class="ing-inputs">
                <input
                  class="input"
                  placeholder="Składnik…"
                  aria-label="Nazwa składnika"
                  .value=${n.name}
                  @input=${g=>this._patchIngredient(d,{name:g.target.value})}
                />
                <input
                  class="input small"
                  placeholder="Ilość"
                  aria-label="Ilość"
                  .value=${n.quantity}
                  @input=${g=>this._patchIngredient(d,{quantity:g.target.value})}
                />
                <input
                  class="input small"
                  placeholder="Jedn."
                  aria-label="Jednostka"
                  .value=${n.unit}
                  @input=${g=>this._patchIngredient(d,{unit:g.target.value})}
                />
                <input
                  class="input small"
                  placeholder="Kategoria"
                  aria-label="Kategoria"
                  .value=${n.category}
                  @input=${g=>this._patchIngredient(d,{category:g.target.value})}
                />
                <button
                  class="icon-btn"
                  aria-label="Usuń składnik"
                  @click=${()=>this._removeIngredient(d)}
                >
                  ${f(T,16,2.4)}
                </button>
              </div>
            `)}
          <button
            class="link-btn"
            @click=${()=>this._patchDraft({ingredients:[...t.ingredients,xt()]})}
          >
            + Dodaj składnik
          </button>

          <div class="field-label">Kroki</div>
          <textarea
            class="input"
            placeholder="Jeden krok w każdej linii…"
            aria-label="Kroki"
            .value=${t.stepsText}
            @input=${n=>this._patchDraft({stepsText:n.target.value})}
          ></textarea>

          <button class="btn primary block" ?disabled=${!e} @click=${this._saveRecipe}>
            ${this._busy?"Zapisywanie\u2026":"Dodaj przepis"}
          </button>
        </div>
      </div>
    `}_patchDraft(t){this._draft={...this._draft,...t}}_patchIngredient(t,e){this._patchDraft({ingredients:this._draft.ingredients.map((i,r)=>r===t?{...i,...e}:i)})}_removeIngredient(t){let e=this._draft.ingredients.filter((i,r)=>r!==t);this._patchDraft({ingredients:e.length?e:[xt()]})}_removeDraftPhoto(t){URL.revokeObjectURL(this._draft.photos[t].url),this._patchDraft({photos:this._draft.photos.filter((e,i)=>i!==t)})}_removeImportedPhoto(t){this._patchDraft({importedPhotos:this._draft.importedPhotos.filter((e,i)=>i!==t)})}_resetImport(){this._importUrl="",this._importing=!1,this._importSource="",this._importUsedAi=!1,this._importWarnings=[]}async _signImported(t){if(!(!this.hass||!t.length))try{this._signed={...this._signed,...await Ot(this.hass,t)}}catch{}}async _startCooking(t){this._cookStep=0,this._sheet={kind:"cook",recipeId:t.id},await this._requestWakeLock()}async _requestWakeLock(){let t=navigator.wakeLock;if(t)try{this._wakeLock=await t.request("screen"),this._screenAwake=!0}catch{this._screenAwake=!1}}async _releaseWakeLock(){this._screenAwake=!1;let t=this._wakeLock;this._wakeLock=null,t&&await t.release().catch(()=>{})}_renderCookMode(){if(this._sheet?.kind!=="cook")return h;let t=E(this._state,this._sheet.recipeId);if(!t||!t.steps.length)return h;let e=Math.min(this._cookStep,t.steps.length-1),i=e===t.steps.length-1;return l`
      <div class="cook" role="dialog" aria-label=${`Gotowanie: ${t.title}`}>
        <div class="cook-head">
          <button class="icon-btn" aria-label="Zakończ gotowanie" @click=${this._closeSheet}>
            ${f(T,20,2.4)}
          </button>
          <div class="cook-title">${t.title}</div>
          ${this._screenAwake?l`<span class="awake">Ekran nie zgaśnie</span>`:h}
        </div>

        <div class="cook-progress">
          ${t.steps.map((r,a)=>l`<span class=${b({"cook-dot":!0,on:a<=e})}></span>`)}
        </div>

        <div class="cook-body">
          <div class="cook-step-label">Krok ${e+1} z ${t.steps.length}</div>
          <div class="cook-step-text">${t.steps[e]}</div>
        </div>

        <div class="cook-actions">
          <button
            class="btn secondary"
            ?disabled=${e===0}
            @click=${()=>this._cookStep=Math.max(0,e-1)}
          >
            Wstecz
          </button>
          <button
            class="btn primary"
            @click=${()=>{if(!i){this._cookStep=e+1;return}this._closeSheet(),this._showToast("Smacznego!")}}
          >
            ${i?"Gotowe":"Dalej"}
          </button>
        </div>
      </div>
    `}};v.styles=[ht,A`
      :host {
        display: flex;
        flex-direction: column;
        position: relative;
        height: 100%;
        overflow: hidden;
        background: var(--primary-background-color);
      }

      /* --- chrome --- */
      .app-header {
        display: flex;
        align-items: center;
        height: 56px;
        padding: 0 12px;
        gap: 12px;
        flex: 0 0 auto;
        background: var(--app-header-background-color, var(--primary-color));
        color: var(--app-header-text-color, var(--text-primary-color, #fff));
        --mdc-icon-button-size: 40px;
      }
      .app-header .title {
        font-size: 20px;
      }
      .tabs {
        display: flex;
        flex: 0 0 auto;
        border-bottom: 1px solid var(--divider-color);
        background: var(--primary-background-color);
      }
      .tab {
        flex: 1 1 0;
        font: inherit;
        font-size: 0.9rem;
        font-weight: 600;
        border: none;
        background: none;
        color: var(--secondary-text-color);
        padding: 14px 4px 12px;
        cursor: pointer;
        box-shadow: inset 0 -2px 0 0 transparent;
      }
      .tab.active {
        color: var(--primary-color);
        box-shadow: inset 0 -2px 0 0 var(--primary-color);
      }
      .content {
        flex: 1 1 auto;
        overflow-y: auto;
        padding: 16px 16px 96px;
      }
      .inner {
        max-width: 780px;
        margin: 0 auto;
      }
      .inner.wide {
        max-width: 1120px;
      }
      .visually-hidden {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip: rect(0 0 0 0);
        white-space: nowrap;
      }

      /* --- shared bits --- */
      .sub {
        color: var(--secondary-text-color);
        font-size: 0.82rem;
      }
      .section-title {
        font-size: 1.15rem;
        font-weight: 600;
        margin-bottom: 2px;
      }
      .section-sub {
        color: var(--secondary-text-color);
        font-size: 0.85rem;
        margin-bottom: 16px;
      }
      .empty {
        color: var(--secondary-text-color);
        text-align: center;
        padding: 56px 12px;
        line-height: 1.6;
      }
      .dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        flex: 0 0 auto;
      }
      .tags {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        margin-top: 8px;
      }
      .tag {
        font-size: 0.7rem;
        font-weight: 700;
        padding: 2px 9px;
        border-radius: 10px;
        text-transform: capitalize;
      }
      .icon-btn {
        min-width: 40px;
        min-height: 40px;
        border: none;
        background: none;
        color: var(--secondary-text-color);
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        flex: 0 0 auto;
        border-radius: 50%;
      }
      .icon-btn:hover {
        background: var(--secondary-background-color);
      }
      .btn {
        border: none;
        border-radius: 14px;
        padding: 13px 20px;
        font: inherit;
        font-size: 0.9rem;
        font-weight: 700;
        cursor: pointer;
      }
      .btn.primary {
        background: var(--primary-color);
        color: var(--text-primary-color, #fff);
      }
      .btn.secondary {
        background: none;
        color: var(--primary-text-color);
        border: 1px solid var(--divider-color);
      }
      .btn.block {
        width: 100%;
        margin-top: 22px;
        padding: 15px;
      }
      .btn[disabled] {
        opacity: 0.45;
        cursor: default;
      }
      .link-btn {
        background: none;
        border: none;
        font: inherit;
        font-size: 0.82rem;
        font-weight: 600;
        color: var(--primary-color);
        cursor: pointer;
        padding: 6px 0 8px;
      }
      .search {
        display: flex;
        align-items: center;
        gap: 8px;
        background: var(--card-background-color);
        border: 1px solid var(--divider-color);
        border-radius: 12px;
        padding: 4px 12px;
        margin-bottom: 12px;
        color: var(--secondary-text-color);
      }
      .search.inset {
        background: var(--secondary-background-color);
      }
      .search input {
        border: none;
        outline: none;
        background: none;
        flex: 1 1 auto;
        font: inherit;
        font-size: 0.95rem;
        min-height: 40px;
        min-width: 0;
        color: var(--primary-text-color);
      }
      .chips {
        display: flex;
        gap: 8px;
        overflow-x: auto;
        padding-bottom: 12px;
      }
      .chips.wrap {
        flex-wrap: wrap;
        overflow: visible;
      }
      .chip {
        flex: 0 0 auto;
        font: inherit;
        font-size: 0.78rem;
        font-weight: 600;
        border-radius: 16px;
        padding: 8px 14px;
        cursor: pointer;
        white-space: nowrap;
        text-transform: capitalize;
        border: 1px solid var(--divider-color);
        background: none;
        color: var(--primary-text-color);
      }
      .chip.active {
        border-color: var(--primary-color);
        color: var(--primary-color);
        background: color-mix(in srgb, var(--primary-color) 15%, transparent);
      }
      .photo {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .placeholder {
        width: 100%;
        height: 100%;
      }

      /* --- recipes --- */
      .recipe-grid {
        display: grid;
        gap: 12px;
        grid-template-columns: 1fr;
      }
      @media (min-width: 640px) {
        .recipe-grid {
          grid-template-columns: 1fr 1fr;
        }
      }
      .recipe-card {
        background: var(--card-background-color);
        border: 1px solid var(--divider-color);
        border-radius: 16px;
        overflow: hidden;
        cursor: pointer;
      }
      .recipe-card > .photo,
      .recipe-card > .placeholder {
        height: 128px;
      }
      .recipe-body {
        padding: 12px 14px 14px;
      }
      .recipe-title {
        font-size: 0.98rem;
        font-weight: 600;
      }

      /* --- planner --- */
      .planner {
        display: grid;
        gap: 12px;
      }
      @media (min-width: 640px) {
        .planner {
          grid-template-columns: 1fr 1fr;
        }
      }
      .day-card {
        background: var(--card-background-color);
        border: 1px solid var(--divider-color);
        border-radius: 14px;
      }
      .day-head {
        display: flex;
        align-items: baseline;
        gap: 8px;
        padding: 12px 14px 4px;
      }
      .day-label {
        font-size: 0.95rem;
        font-weight: 600;
      }
      .day-date {
        font-size: 0.78rem;
        color: var(--secondary-text-color);
      }
      .day-slots {
        padding: 2px 10px 10px;
      }
      .slot {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 5px 4px;
      }
      .slot-name {
        width: 76px;
        flex: 0 0 auto;
        font-size: 0.72rem;
        font-weight: 600;
        color: var(--secondary-text-color);
        text-transform: uppercase;
        letter-spacing: 0.03em;
      }
      .slot-chip {
        flex: 1 1 auto;
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        background: var(--secondary-background-color);
        border-radius: 10px;
        padding: 4px 6px 4px 8px;
        cursor: pointer;
      }
      .slot-thumb {
        width: 26px;
        height: 26px;
        border-radius: 6px;
        flex: 0 0 auto;
      }
      .slot-title {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 0.86rem;
      }
      .slot-servings {
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--secondary-text-color);
        flex: 0 0 auto;
      }
      .slot-chip .icon-btn {
        min-width: 30px;
        min-height: 30px;
      }
      .slot-add {
        flex: 1 1 auto;
        text-align: left;
        border: 1px dashed var(--divider-color);
        background: none;
        border-radius: 10px;
        padding: 11px 10px;
        font: inherit;
        font-size: 0.84rem;
        color: var(--secondary-text-color);
        cursor: pointer;
      }

      /* --- shopping --- */
      .group-head {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 18px 0 8px;
      }
      .group-name {
        font-size: 0.82rem;
        font-weight: 600;
      }
      .group-count {
        font-size: 0.72rem;
        color: var(--secondary-text-color);
      }
      .item-row {
        display: flex;
        align-items: center;
        gap: 12px;
        background: var(--card-background-color);
        border: 1px solid var(--divider-color);
        border-radius: 12px;
        padding: 12px;
        margin-bottom: 7px;
        cursor: pointer;
      }
      .checkbox {
        width: 20px;
        height: 20px;
        border-radius: 6px;
        flex: 0 0 auto;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 1.6px solid var(--divider-color);
        color: var(--text-primary-color, #fff);
      }
      .checkbox.checked {
        border-color: transparent;
        background: var(--success-color, #43a047);
      }
      .item-main {
        flex: 1 1 auto;
        min-width: 0;
      }
      .item-name {
        font-size: 0.9rem;
      }
      .item-name.struck {
        text-decoration: line-through;
        color: var(--secondary-text-color);
      }
      .item-for {
        font-size: 0.78rem;
        color: var(--secondary-text-color);
        margin-top: 1px;
      }
      .item-qty {
        font-size: 0.86rem;
        font-weight: 600;
        color: var(--secondary-text-color);
        flex: 0 0 auto;
        white-space: nowrap;
      }
      .export-spacer {
        height: 12px;
      }
      .export-bar {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 30;
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px 16px;
        background: var(--card-background-color);
        border-top: 1px solid var(--divider-color);
      }
      .export-text {
        flex: 1 1 auto;
        min-width: 0;
      }
      .export-count {
        font-size: 0.92rem;
        font-weight: 600;
      }

      /* --- fab --- */
      .fab {
        position: absolute;
        right: 18px;
        bottom: 22px;
        width: 56px;
        height: 56px;
        border-radius: 50%;
        border: none;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 20;
        background: var(--primary-color);
        color: var(--text-primary-color, #fff);
        box-shadow: 0 6px 16px color-mix(in srgb, var(--primary-color) 40%, transparent);
      }

      /* --- sheets --- */
      .backdrop {
        position: absolute;
        inset: 0;
        z-index: 40;
        background: rgba(0, 0, 0, 0.55);
        animation: backdropIn 0.18s ease;
      }
      @keyframes backdropIn {
        from {
          opacity: 0;
        }
      }
      @keyframes sheetUp {
        from {
          transform: translateY(100%);
        }
      }
      .sheet {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 41;
        max-width: 640px;
        margin: 0 auto;
        max-height: 92%;
        overflow-y: auto;
        border-radius: 20px 20px 0 0;
        background: var(--card-background-color);
        box-shadow: 0 -10px 30px rgba(0, 0, 0, 0.4);
        animation: sheetUp 0.22s cubic-bezier(0.32, 0.72, 0.35, 1);
        padding: 0 20px 24px;
      }
      .sheet.tall {
        padding: 0;
      }
      .sheet-body {
        padding: 6px 20px 28px;
      }
      .sheet-title {
        font-size: 1.08rem;
        font-weight: 600;
        margin-bottom: 2px;
      }
      .grabber {
        width: 36px;
        height: 4px;
        border-radius: 2px;
        background: var(--divider-color);
        margin: 10px auto 8px;
      }
      .field-label {
        font-size: 0.74rem;
        font-weight: 700;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--secondary-text-color);
        margin: 18px 0 8px;
      }
      .label-note {
        font-weight: 400;
        text-transform: none;
        letter-spacing: normal;
      }
      .field-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .sheet-actions {
        display: flex;
        gap: 10px;
        margin-top: 24px;
      }
      .sheet-actions .btn {
        flex: 1 1 0;
      }

      /* --- import from a URL --- */
      .import {
        margin: 12px 0 18px;
        padding: 12px;
        border: 1px solid var(--divider-color);
        border-radius: var(--ha-card-border-radius, 12px);
      }
      .import-row {
        display: flex;
        gap: 8px;
        align-items: center;
      }
      .import-row .input {
        flex: 1 1 auto;
        min-width: 0;
      }
      .import-row .btn {
        flex: 0 0 auto;
        min-height: 48px;
      }
      .import .sub {
        display: block;
        margin-top: 8px;
      }
      .warnings {
        margin: 8px 0 0;
        padding-left: 18px;
        font-size: 0.85rem;
        line-height: 1.45;
        color: var(--warning-color, var(--secondary-text-color));
      }
      .input {
        width: 100%;
        box-sizing: border-box;
        font: inherit;
        font-size: 0.95rem;
        color: var(--primary-text-color);
        background: var(--secondary-background-color);
        border: 1px solid var(--divider-color);
        border-radius: 10px;
        padding: 12px;
        min-height: 44px;
        min-width: 0;
      }
      .input:focus {
        outline: none;
        border-color: var(--primary-color);
      }
      textarea.input {
        min-height: 80px;
        resize: vertical;
      }
      .stepper {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .step-btn {
        width: 44px;
        height: 44px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        border: 1px solid var(--divider-color);
        background: var(--secondary-background-color);
        color: var(--primary-text-color);
      }
      .step-value {
        font-size: 0.95rem;
        font-weight: 600;
        min-width: 96px;
        text-align: center;
      }

      /* --- detail sheet --- */
      .gallery {
        position: relative;
        height: 220px;
        overflow: hidden;
        border-radius: 20px 20px 0 0;
        background: var(--secondary-background-color);
      }
      .round-btn {
        position: absolute;
        width: 34px;
        height: 34px;
        border-radius: 50%;
        border: none;
        background: rgba(0, 0, 0, 0.45);
        color: #fff;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 2;
      }
      .round-btn.close {
        top: 12px;
        right: 12px;
      }
      .round-btn.nav {
        top: 50%;
        transform: translateY(-50%);
      }
      .round-btn.prev {
        left: 10px;
      }
      .round-btn.next {
        right: 10px;
      }
      .dots {
        position: absolute;
        bottom: 10px;
        left: 0;
        right: 0;
        display: flex;
        justify-content: center;
        gap: 5px;
        z-index: 2;
      }
      .dots .dot {
        width: 6px;
        height: 6px;
        border-radius: 3px;
        cursor: pointer;
        transition: width 0.2s;
        background: rgba(255, 255, 255, 0.55);
      }
      .dots .dot.on {
        width: 16px;
        background: #fff;
      }
      .thumbs {
        display: flex;
        gap: 10px;
        overflow-x: auto;
        padding: 4px 2px 6px;
      }
      .thumb-wrap {
        position: relative;
        flex: 0 0 auto;
      }
      .thumb {
        width: 56px;
        height: 56px;
        padding: 0;
        border: none;
        border-radius: 9px;
        overflow: hidden;
        cursor: pointer;
        background: var(--secondary-background-color);
      }
      .thumb.on {
        outline: 2px solid var(--primary-color);
        outline-offset: 1px;
      }
      .thumb-remove {
        position: absolute;
        top: -6px;
        right: -6px;
        width: 20px;
        height: 20px;
        border: none;
        border-radius: 50%;
        cursor: pointer;
        background: var(--error-color, #db4437);
        color: #fff;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
      }
      .thumb-add {
        width: 56px;
        height: 56px;
        flex: 0 0 auto;
        border-radius: 9px;
        border: 1.5px dashed var(--divider-color);
        background: none;
        color: var(--secondary-text-color);
        cursor: pointer;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2px;
        font: inherit;
        font-size: 0.66rem;
        font-weight: 600;
      }
      .detail-head {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-top: 10px;
      }
      .detail-title {
        flex: 1 1 auto;
        font-size: 1.2rem;
        font-weight: 700;
      }
      .time-line {
        margin-top: 10px;
      }
      .ing-row {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 9px 0;
        border-bottom: 1px solid var(--divider-color);
      }
      .ing-name {
        flex: 1 1 auto;
        font-size: 0.88rem;
      }
      .ing-qty {
        font-size: 0.86rem;
        font-weight: 600;
        color: var(--secondary-text-color);
        white-space: nowrap;
      }
      .ing-inputs {
        display: grid;
        grid-template-columns: 2fr 1fr 1fr 1fr auto;
        gap: 6px;
        margin-bottom: 6px;
      }
      @media (max-width: 560px) {
        .ing-inputs {
          grid-template-columns: 1fr 1fr auto;
        }
      }
      .step-row {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        padding: 8px 0;
      }
      .step-num {
        width: 24px;
        height: 24px;
        border-radius: 50%;
        background: var(--secondary-background-color);
        font-size: 0.76rem;
        font-weight: 700;
        display: flex;
        align-items: center;
        justify-content: center;
        flex: 0 0 auto;
        margin-top: 1px;
      }
      .step-text {
        font-size: 0.88rem;
        line-height: 1.5;
      }
      .nutrition {
        display: flex;
        gap: 8px;
      }
      .tile {
        flex: 1 1 0;
        background: var(--secondary-background-color);
        border-radius: 10px;
        padding: 10px 6px;
        text-align: center;
      }
      .tile-value {
        font-size: 1.05rem;
        font-weight: 700;
      }
      .tile-label {
        font-size: 0.7rem;
        color: var(--secondary-text-color);
      }

      /* --- picker / placer --- */
      .pick-row {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 8px;
        border-radius: 12px;
        cursor: pointer;
      }
      .pick-row:hover {
        background: var(--secondary-background-color);
      }
      .pick-thumb {
        width: 44px;
        height: 44px;
        border-radius: 9px;
        overflow: hidden;
        flex: 0 0 auto;
      }
      .pick-main {
        flex: 1 1 auto;
        min-width: 0;
      }
      .pick-title {
        font-size: 0.9rem;
        font-weight: 500;
      }
      .pick-row .tags {
        margin-top: 4px;
      }
      .pick-row.busy {
        background: var(--secondary-background-color);
        cursor: progress;
      }
      .pick-row.locked {
        opacity: 0.5;
        pointer-events: none;
      }
      .pick-section {
        margin-top: 16px;
      }
      .pick-hint {
        margin: 2px 0 6px;
      }
      .country-row {
        display: flex;
        align-items: center;
        gap: 10px;
        margin: 10px 0 4px;
      }
      .country-row .field-label {
        margin: 0;
      }
      .country-select {
        min-height: 40px;
        padding: 8px 10px;
      }
      .country-row .country-select {
        width: auto;
        flex: 1 1 auto;
        max-width: 280px;
      }
      .place-grid {
        margin-top: 14px;
      }
      .place-row {
        padding: 8px 0;
        border-bottom: 1px solid var(--divider-color);
      }
      .place-row:last-child {
        border-bottom: none;
      }
      .place-day {
        display: flex;
        align-items: baseline;
        gap: 8px;
        margin-bottom: 6px;
      }
      .place-slots {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 6px;
      }
      .place-slot {
        font: inherit;
        font-size: 0.76rem;
        font-weight: 600;
        padding: 10px 4px;
        border-radius: 10px;
        cursor: pointer;
        border: 1px solid var(--divider-color);
        background: none;
        color: var(--primary-text-color);
      }
      .place-slot.taken {
        border-style: dashed;
        color: var(--secondary-text-color);
      }
      .place-slot:hover {
        border-color: var(--primary-color);
        color: var(--primary-color);
      }
      .place-slot[disabled] {
        opacity: 0.5;
        cursor: progress;
      }

      /* --- odkrywaj --- */
      .map-bar {
        display: flex;
        align-items: center;
        gap: 8px 14px;
        flex-wrap: wrap;
        margin: 2px 0 10px;
      }
      .map-toggle {
        display: flex;
        align-items: center;
        gap: 6px;
        border: none;
        background: none;
        padding: 6px 2px;
        font: inherit;
        font-size: 0.95rem;
        font-weight: 600;
        color: var(--primary-text-color);
        cursor: pointer;
      }
      .full-only {
        display: flex;
        align-items: center;
        gap: 6px;
        margin-left: auto;
        font-size: 0.82rem;
        color: var(--secondary-text-color);
        cursor: pointer;
      }
      .full-only input {
        accent-color: var(--primary-color);
        width: 16px;
        height: 16px;
        margin: 0;
      }
      .roll-btn {
        padding: 10px 16px;
      }
      .map-hint {
        margin: 6px 2px 10px;
        font-size: 0.76rem;
      }
      .country-strip {
        margin-bottom: 4px;
      }
      .country-strip .chip {
        text-transform: none;
      }
      .strip-more {
        flex: 0 0 auto;
        white-space: nowrap;
      }
      .roll-banner {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 10px 14px;
        padding: 12px 16px;
        margin: 4px 0 14px;
        border-radius: 16px;
        border: 1px solid color-mix(in srgb, var(--accent-color, #ff9800) 55%, transparent);
        background: color-mix(in srgb, var(--accent-color, #ff9800) 12%, var(--card-background-color));
        animation: roll-in 0.35s ease-out;
      }
      @keyframes roll-in {
        from {
          opacity: 0;
          transform: translateY(-6px);
        }
      }
      .roll-flag {
        font-size: 2rem;
        line-height: 1;
      }
      .roll-text {
        flex: 1 1 160px;
      }
      .roll-title {
        font-weight: 700;
        font-size: 1.02rem;
      }
      .roll-dish {
        padding: 9px 16px;
      }
      @media (max-width: 480px) {
        .full-only {
          margin-left: 0;
        }
        .roll-btn {
          width: 100%;
        }
      }
      .discover-bar {
        display: flex;
        gap: 8px;
        align-items: flex-start;
      }
      .discover-bar .search {
        flex: 1 1 auto;
      }
      .filter-toggle {
        display: flex;
        align-items: center;
        gap: 6px;
        min-height: 50px;
        padding: 0 14px;
        border-radius: 12px;
        border: 1px solid var(--divider-color);
        background: var(--card-background-color);
        color: var(--primary-text-color);
        font: inherit;
        font-size: 0.88rem;
        font-weight: 600;
        cursor: pointer;
      }
      .filter-toggle.active {
        border-color: var(--primary-color);
        color: var(--primary-color);
      }
      .count-badge {
        min-width: 20px;
        height: 20px;
        padding: 0 6px;
        box-sizing: border-box;
        border-radius: 10px;
        background: var(--primary-color);
        color: var(--text-primary-color, #fff);
        font-size: 0.72rem;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .filters {
        background: var(--card-background-color);
        border: 1px solid var(--divider-color);
        border-radius: 16px;
        padding: 12px 14px 6px;
        margin-bottom: 14px;
      }
      .filter-row {
        display: flex;
        align-items: center;
        gap: 8px 10px;
        flex-wrap: wrap;
        padding: 6px 0;
      }
      .filter-row .chips {
        padding-bottom: 0;
        flex: 1 1 0;
        min-width: 0;
      }
      .filter-label {
        flex: 0 0 76px;
        font-size: 0.72rem;
        font-weight: 700;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--secondary-text-color);
      }
      .filter-row select + .filter-label {
        flex-basis: auto;
        margin-left: 10px;
      }
      .filter-hint {
        margin: -2px 0 6px 86px;
        font-size: 0.76rem;
      }
      .chip.facet-chip {
        text-transform: none;
      }
      .chip.facet-chip[disabled] {
        opacity: 0.4;
        cursor: default;
      }
      .chip-count {
        margin-left: 6px;
        font-weight: 500;
        color: var(--secondary-text-color);
      }
      .chip.active .chip-count {
        color: inherit;
      }
      .chip.removable {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        text-transform: none;
      }
      .filter-select {
        width: auto;
        min-width: 0;
        padding: 7px 10px;
        font-size: 0.82rem;
        border-radius: 16px;
      }
      .country-filter {
        max-width: 230px;
      }
      .ing-filters {
        flex: 1 1 0;
        min-width: 0;
        display: grid;
        gap: 8px;
        grid-template-columns: 1fr 1fr;
      }
      .term-filter {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        align-content: flex-start;
      }
      .term-filter .input {
        flex: 1 1 100%;
        padding: 8px 12px;
        font-size: 0.85rem;
      }
      .active-filters {
        flex-wrap: wrap;
        overflow: visible;
      }
      .notice {
        background: var(--secondary-background-color);
        border-radius: 12px;
        padding: 10px 14px;
        margin: 10px 0 12px;
        font-size: 0.85rem;
        line-height: 1.5;
      }
      .notice.error {
        background: color-mix(in srgb, var(--error-color, #db4437) 14%, transparent);
      }
      .notice .link-btn {
        padding: 0 0 0 6px;
      }
      .results-head {
        display: flex;
        justify-content: space-between;
        margin: 4px 2px 10px;
      }
      .dish-grid {
        display: grid;
        gap: 12px;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 200px), 1fr));
      }
      @media (max-width: 480px) {
        .dish-grid {
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }
        .filter-label {
          flex-basis: 100%;
        }
        .filter-hint {
          margin-left: 0;
        }
        .ing-filters {
          grid-template-columns: 1fr;
        }
      }
      .dish-card {
        position: relative;
        display: flex;
        flex-direction: column;
        background: var(--card-background-color);
        border: 1px solid var(--divider-color);
        border-radius: 16px;
        overflow: hidden;
        cursor: pointer;
      }
      .dish-card:hover,
      .dish-card:focus-visible {
        border-color: var(--primary-color);
      }
      .dish-photo {
        position: relative;
        height: 132px;
        background: var(--secondary-background-color);
      }
      .badge {
        position: absolute;
        top: 8px;
        left: 8px;
        font-size: 0.68rem;
        font-weight: 700;
        padding: 3px 8px;
        border-radius: 8px;
        background: rgba(0, 0, 0, 0.6);
        color: #fff;
      }
      .badge.mine,
      .badge.copied {
        background: var(--primary-color);
        color: var(--text-primary-color, #fff);
      }
      .badge.wikidata {
        background: rgba(0, 0, 0, 0.6);
        color: #ffe9a8;
      }
      .badge.inline {
        position: static;
      }
      .dish-body {
        padding: 10px 12px 12px;
        flex: 1 1 auto;
      }
      .dish-title {
        font-size: 0.92rem;
        font-weight: 600;
        line-height: 1.3;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .dish-en {
        font-style: italic;
        margin-top: 2px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .dish-meta {
        margin-top: 4px;
      }
      .dish-card .tags {
        margin-top: 6px;
      }
      .dish-plan {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        margin: 0 12px 12px;
        padding: 8px;
        border-radius: 10px;
        border: 1px solid var(--divider-color);
        background: none;
        color: var(--primary-color);
        font: inherit;
        font-size: 0.8rem;
        font-weight: 700;
        cursor: pointer;
      }
      .dish-plan:hover {
        background: color-mix(in srgb, var(--primary-color) 12%, transparent);
      }
      .dish-origin {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        margin-top: 8px;
      }
      .origin-chip {
        font-size: 0.8rem;
        padding: 3px 10px;
        border-radius: 10px;
        background: var(--secondary-background-color);
      }
      .dish-desc {
        font-size: 0.9rem;
        line-height: 1.5;
        margin: 14px 0 0;
      }
      .dish-links {
        display: flex;
        flex-wrap: wrap;
        gap: 4px 18px;
        margin-top: 14px;
      }
      .dish-links a {
        text-decoration: none;
      }

      /* --- cook mode --- */
      .cook {
        position: absolute;
        inset: 0;
        z-index: 50;
        background: var(--primary-background-color);
        display: flex;
        flex-direction: column;
      }
      .cook-head {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 14px 16px;
      }
      .cook-title {
        flex: 1 1 auto;
        text-align: center;
        font-size: 0.92rem;
        font-weight: 600;
      }
      .awake {
        font-size: 0.68rem;
        font-weight: 700;
        padding: 4px 9px;
        border-radius: 10px;
        color: var(--success-color, #43a047);
        background: color-mix(in srgb, var(--success-color, #43a047) 20%, transparent);
      }
      .cook-progress {
        display: flex;
        gap: 5px;
        padding: 0 16px 8px;
      }
      .cook-dot {
        flex: 1 1 0;
        height: 4px;
        border-radius: 2px;
        background: var(--divider-color);
      }
      .cook-dot.on {
        background: var(--primary-color);
      }
      .cook-body {
        flex: 1 1 auto;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        gap: 14px;
        padding: 24px 30px;
      }
      .cook-step-label {
        font-size: 0.78rem;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--secondary-text-color);
      }
      .cook-step-text {
        font-size: 1.5rem;
        font-weight: 600;
        line-height: 1.4;
        max-width: 22ch;
      }
      .cook-actions {
        display: flex;
        gap: 10px;
        padding: 16px 20px 26px;
      }
      .cook-actions .btn {
        flex: 1 1 0;
      }

      /* --- tag settings --- */
      .header-btn {
        color: inherit;
        margin-left: auto;
      }
      .header-btn:hover {
        background: rgba(255, 255, 255, 0.12);
      }
      .sheet-head {
        display: flex;
        align-items: flex-start;
        gap: 8px;
      }
      .sheet-head-text {
        flex: 1 1 auto;
        min-width: 0;
      }
      .new-tag {
        display: flex;
        gap: 8px;
        margin: 16px 0 4px;
      }
      .new-tag .input {
        flex: 1 1 auto;
      }
      .tag-list {
        padding-bottom: 8px;
      }
      .tag-row {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 0;
        border-bottom: 1px solid var(--divider-color);
      }
      .tag-row:last-child {
        border-bottom: none;
      }
      .tag-row.editing {
        flex-wrap: wrap;
      }
      .tag-row.editing .input {
        flex: 1 1 180px;
      }
      .tag-usage {
        flex: 1 1 auto;
        text-align: right;
      }
      .icon-btn[disabled] {
        opacity: 0.35;
        cursor: default;
      }
      .icon-btn[disabled]:hover {
        background: none;
      }
      .swatches {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        flex: 1 1 100%;
      }
      .swatch {
        width: 26px;
        height: 26px;
        border-radius: 50%;
        border: 2px solid transparent;
        cursor: pointer;
        padding: 0;
        font: inherit;
        font-size: 0.7rem;
        font-weight: 700;
      }
      .swatch.on {
        border-color: var(--primary-text-color);
      }
      .swatch.auto {
        background: var(--secondary-background-color);
        color: var(--secondary-text-color);
        border-color: var(--divider-color);
      }
      .swatch.auto.on {
        border-color: var(--primary-text-color);
      }
      .tag-row-actions {
        margin-left: auto;
      }

      /* --- toast --- */
      @keyframes toastIn {
        from {
          opacity: 0;
          transform: translate(-50%, 12px);
        }
      }
      .toast {
        position: absolute;
        left: 50%;
        bottom: 24px;
        transform: translateX(-50%);
        z-index: 60;
        width: max-content;
        max-width: min(80%, 560px);
        /* Wraps: a catalog copy appends a warning that must be read whole. */
        white-space: normal;
        text-align: center;
        line-height: 1.35;
        font-size: 0.82rem;
        padding: 11px 18px;
        border-radius: 18px;
        background: var(--secondary-background-color);
        color: var(--primary-text-color);
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
        animation: toastIn 0.2s ease;
      }
    `],u([z({attribute:!1})],v.prototype,"narrow",2),u([m()],v.prototype,"_state",2),u([m()],v.prototype,"_tab",2),u([m()],v.prototype,"_sheet",2),u([m()],v.prototype,"_toast",2),u([m()],v.prototype,"_query",2),u([m()],v.prototype,"_tagFilter",2),u([m()],v.prototype,"_pickerQuery",2),u([m()],v.prototype,"_pickerTag",2),u([m()],v.prototype,"_pickerCatalog",2),u([m()],v.prototype,"_pickerCatalogTotal",2),u([m()],v.prototype,"_pickerCatalogLoading",2),u([m()],v.prototype,"_catalogDownloading",2),u([m()],v.prototype,"_adoptingRef",2),u([m()],v.prototype,"_dQuery",2),u([m()],v.prototype,"_dFilters",2),u([m()],v.prototype,"_dItems",2),u([m()],v.prototype,"_dTotal",2),u([m()],v.prototype,"_dFacets",2),u([m()],v.prototype,"_dStatus",2),u([m()],v.prototype,"_dLoading",2),u([m()],v.prototype,"_dError",2),u([m()],v.prototype,"_dFiltersOpen",2),u([m()],v.prototype,"_dMapOpen",2),u([m()],v.prototype,"_dFullOnly",2),u([m()],v.prototype,"_dFocus",2),u([m()],v.prototype,"_dRolled",2),u([m()],v.prototype,"_dRolling",2),u([m()],v.prototype,"_dAllCountries",2),u([m()],v.prototype,"_dAllTags",2),u([m()],v.prototype,"_dIncludeDraft",2),u([m()],v.prototype,"_dExcludeDraft",2),u([m()],v.prototype,"_dish",2),u([m()],v.prototype,"_dishError",2),u([m()],v.prototype,"_detailServings",2),u([m()],v.prototype,"_galleryIndex",2),u([m()],v.prototype,"_busy",2),u([m()],v.prototype,"_draft",2),u([m()],v.prototype,"_importUrl",2),u([m()],v.prototype,"_importing",2),u([m()],v.prototype,"_importSource",2),u([m()],v.prototype,"_importUsedAi",2),u([m()],v.prototype,"_importWarnings",2),u([m()],v.prototype,"_cookStep",2),u([m()],v.prototype,"_screenAwake",2),u([m()],v.prototype,"_newTag",2),u([m()],v.prototype,"_editingTag",2),u([m()],v.prototype,"_items",2),u([m()],v.prototype,"_checked",2),u([m()],v.prototype,"_exporting",2),u([m()],v.prototype,"_signed",2);var N=class extends O{constructor(){super(...arguments);this._state=mt}setConfig(t){this._config=t}getCardSize(){return 4}static getStubConfig(){return{type:"custom:meal-planner-card"}}connectedCallback(){super.connectedCallback(),this._maybeSubscribe()}disconnectedCallback(){super.disconnectedCallback(),this._unsub?.then(t=>t()),this._unsub=void 0}willUpdate(t){t.has("hass")&&this._maybeSubscribe()}_maybeSubscribe(){!this.hass||this._unsub||(this._unsub=gt(this.hass,t=>this._state=t))}render(){if(!this._config||!this.hass)return h;let t=vt();return l`
      <ha-card>
        <div class="header">${this._config.title??"Posi\u0142ki w tym tygodniu"}</div>
        <div class="card-content">
          ${t.map(e=>{let i=this._state.plan.filter(r=>r.date===e).sort((r,a)=>r.slot.localeCompare(a.slot));return l`
              <div class="day">
                <span class="d">${Se(e)}</span>
                <span class="meals">
                  ${i.length===0?l`<span class="muted">—</span>`:i.map(r=>{let a=E(this._state,r.recipe_id);return l`<span class="meal">${a?a.title:"?"}</span>`})}
                </span>
              </div>
            `})}
        </div>
      </ha-card>
    `}};N.styles=[ht,A`
      .header {
        padding: 16px 16px 8px;
        font-size: 1.1rem;
        font-weight: 500;
      }
      .card-content {
        padding: 0 16px 12px;
      }
      .day {
        display: flex;
        gap: 10px;
        padding: 6px 0;
        border-bottom: 1px solid var(--divider-color);
      }
      .day:last-child {
        border-bottom: none;
      }
      .d {
        width: 96px;
        flex: 0 0 auto;
        color: var(--secondary-text-color);
      }
      .meals {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
      }
      .meal {
        font-size: 0.9em;
      }
      .meal:not(:last-child)::after {
        content: ",";
      }
    `],u([m()],N.prototype,"_config",2),u([m()],N.prototype,"_state",2);customElements.get(jt)||customElements.define(jt,v);customElements.get(et)||customElements.define(et,N);window.customCards=window.customCards||[];window.customCards.some(o=>o.type===et)||window.customCards.push({type:et,name:xe,description:$e,preview:!0});
