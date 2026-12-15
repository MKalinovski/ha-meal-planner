var Ue=Object.defineProperty;var Be=Object.getOwnPropertyDescriptor;var u=(a,s,t,e)=>{for(var i=e>1?void 0:e?Be(s,t):s,r=a.length-1,o;r>=0;r--)(o=a[r])&&(i=(e?o(s,t,i):o(i))||i);return e&&i&&Ue(s,t,i),i};var at=globalThis,ot=at.ShadowRoot&&(at.ShadyCSS===void 0||at.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,$t=Symbol(),re=new WeakMap,G=class{constructor(s,t,e){if(this._$cssResult$=!0,e!==$t)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=s,this.t=t}get styleSheet(){let s=this.o,t=this.t;if(ot&&s===void 0){let e=t!==void 0&&t.length===1;e&&(s=re.get(t)),s===void 0&&((this.o=s=new CSSStyleSheet).replaceSync(this.cssText),e&&re.set(t,s))}return s}toString(){return this.cssText}},ae=a=>new G(typeof a=="string"?a:a+"",void 0,$t),E=(a,...s)=>{let t=a.length===1?a[0]:s.reduce((e,i,r)=>e+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+a[r+1],a[0]);return new G(t,a,$t)},oe=(a,s)=>{if(ot)a.adoptedStyleSheets=s.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of s){let e=document.createElement("style"),i=at.litNonce;i!==void 0&&e.setAttribute("nonce",i),e.textContent=t.cssText,a.appendChild(e)}},wt=ot?a=>a:a=>a instanceof CSSStyleSheet?(s=>{let t="";for(let e of s.cssRules)t+=e.cssText;return ae(t)})(a):a;var{is:He,defineProperty:Ke,getOwnPropertyDescriptor:qe,getOwnPropertyNames:We,getOwnPropertySymbols:Ge,getPrototypeOf:Ze}=Object,nt=globalThis,ne=nt.trustedTypes,Ve=ne?ne.emptyScript:"",Ye=nt.reactiveElementPolyfillSupport,Z=(a,s)=>a,V={toAttribute(a,s){switch(s){case Boolean:a=a?Ve:null;break;case Object:case Array:a=a==null?a:JSON.stringify(a)}return a},fromAttribute(a,s){let t=a;switch(s){case Boolean:t=a!==null;break;case Number:t=a===null?null:Number(a);break;case Object:case Array:try{t=JSON.parse(a)}catch{t=null}}return t}},lt=(a,s)=>!He(a,s),le={attribute:!0,type:String,converter:V,reflect:!1,useDefault:!1,hasChanged:lt};Symbol.metadata??=Symbol("metadata"),nt.litPropertyMetadata??=new WeakMap;var R=class extends HTMLElement{static addInitializer(s){this._$Ei(),(this.l??=[]).push(s)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(s,t=le){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(s)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(s,t),!t.noAccessor){let e=Symbol(),i=this.getPropertyDescriptor(s,e,t);i!==void 0&&Ke(this.prototype,s,i)}}static getPropertyDescriptor(s,t,e){let{get:i,set:r}=qe(this.prototype,s)??{get(){return this[t]},set(o){this[t]=o}};return{get:i,set(o){let c=i?.call(this);r?.call(this,o),this.requestUpdate(s,c,e)},configurable:!0,enumerable:!0}}static getPropertyOptions(s){return this.elementProperties.get(s)??le}static _$Ei(){if(this.hasOwnProperty(Z("elementProperties")))return;let s=Ze(this);s.finalize(),s.l!==void 0&&(this.l=[...s.l]),this.elementProperties=new Map(s.elementProperties)}static finalize(){if(this.hasOwnProperty(Z("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Z("properties"))){let t=this.properties,e=[...We(t),...Ge(t)];for(let i of e)this.createProperty(i,t[i])}let s=this[Symbol.metadata];if(s!==null){let t=litPropertyMetadata.get(s);if(t!==void 0)for(let[e,i]of t)this.elementProperties.set(e,i)}this._$Eh=new Map;for(let[t,e]of this.elementProperties){let i=this._$Eu(t,e);i!==void 0&&this._$Eh.set(i,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(s){let t=[];if(Array.isArray(s)){let e=new Set(s.flat(1/0).reverse());for(let i of e)t.unshift(wt(i))}else s!==void 0&&t.push(wt(s));return t}static _$Eu(s,t){let e=t.attribute;return e===!1?void 0:typeof e=="string"?e:typeof s=="string"?s.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(s=>this.enableUpdating=s),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(s=>s(this))}addController(s){(this._$EO??=new Set).add(s),this.renderRoot!==void 0&&this.isConnected&&s.hostConnected?.()}removeController(s){this._$EO?.delete(s)}_$E_(){let s=new Map,t=this.constructor.elementProperties;for(let e of t.keys())this.hasOwnProperty(e)&&(s.set(e,this[e]),delete this[e]);s.size>0&&(this._$Ep=s)}createRenderRoot(){let s=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return oe(s,this.constructor.elementStyles),s}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(s=>s.hostConnected?.())}enableUpdating(s){}disconnectedCallback(){this._$EO?.forEach(s=>s.hostDisconnected?.())}attributeChangedCallback(s,t,e){this._$AK(s,e)}_$ET(s,t){let e=this.constructor.elementProperties.get(s),i=this.constructor._$Eu(s,e);if(i!==void 0&&e.reflect===!0){let r=(e.converter?.toAttribute!==void 0?e.converter:V).toAttribute(t,e.type);this._$Em=s,r==null?this.removeAttribute(i):this.setAttribute(i,r),this._$Em=null}}_$AK(s,t){let e=this.constructor,i=e._$Eh.get(s);if(i!==void 0&&this._$Em!==i){let r=e.getPropertyOptions(i),o=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:V;this._$Em=i;let c=o.fromAttribute(t,r.type);this[i]=c??this._$Ej?.get(i)??c,this._$Em=null}}requestUpdate(s,t,e,i=!1,r){if(s!==void 0){let o=this.constructor;if(i===!1&&(r=this[s]),e??=o.getPropertyOptions(s),!((e.hasChanged??lt)(r,t)||e.useDefault&&e.reflect&&r===this._$Ej?.get(s)&&!this.hasAttribute(o._$Eu(s,e))))return;this.C(s,t,e)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(s,t,{useDefault:e,reflect:i,wrapped:r},o){e&&!(this._$Ej??=new Map).has(s)&&(this._$Ej.set(s,o??t??this[s]),r!==!0||o!==void 0)||(this._$AL.has(s)||(this.hasUpdated||e||(t=void 0),this._$AL.set(s,t)),i===!0&&this._$Em!==s&&(this._$Eq??=new Set).add(s))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let s=this.scheduleUpdate();return s!=null&&await s,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,r]of this._$Ep)this[i]=r;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[i,r]of e){let{wrapped:o}=r,c=this[i];o!==!0||this._$AL.has(i)||c===void 0||this.C(i,void 0,r,c)}}let s=!1,t=this._$AL;try{s=this.shouldUpdate(t),s?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(e){throw s=!1,this._$EM(),e}s&&this._$AE(t)}willUpdate(s){}_$AE(s){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(s)),this.updated(s)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(s){return!0}update(s){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(s){}firstUpdated(s){}};R.elementStyles=[],R.shadowRootOptions={mode:"open"},R[Z("elementProperties")]=new Map,R[Z("finalized")]=new Map,Ye?.({ReactiveElement:R}),(nt.reactiveElementVersions??=[]).push("2.1.2");var Et=globalThis,ce=a=>a,ct=Et.trustedTypes,de=ct?ct.createPolicy("lit-html",{createHTML:a=>a}):void 0,ve="$lit$",j=`lit$${Math.random().toFixed(9).slice(2)}$`,_e="?"+j,Qe=`<${_e}>`,L=document,Q=()=>L.createComment(""),J=a=>a===null||typeof a!="object"&&typeof a!="function",Rt=Array.isArray,Je=a=>Rt(a)||typeof a?.[Symbol.iterator]=="function",kt=`[ 	
\f\r]`,Y=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,pe=/-->/g,he=/>/g,D=RegExp(`>|${kt}(?:([^\\s"'>=/]+)(${kt}*=${kt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),ue=/'/g,ge=/"/g,fe=/^(?:script|style|textarea|title)$/i,jt=a=>(s,...t)=>({_$litType$:a,strings:s,values:t}),l=jt(1),dt=jt(2),Oi=jt(3),k=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),me=new WeakMap,M=L.createTreeWalker(L,129);function be(a,s){if(!Rt(a)||!a.hasOwnProperty("raw"))throw Error("invalid template strings array");return de!==void 0?de.createHTML(s):s}var Xe=(a,s)=>{let t=a.length-1,e=[],i,r=s===2?"<svg>":s===3?"<math>":"",o=Y;for(let c=0;c<t;c++){let n=a[c],d,m,h=-1,f=0;for(;f<n.length&&(o.lastIndex=f,m=o.exec(n),m!==null);)f=o.lastIndex,o===Y?m[1]==="!--"?o=pe:m[1]!==void 0?o=he:m[2]!==void 0?(fe.test(m[2])&&(i=RegExp("</"+m[2],"g")),o=D):m[3]!==void 0&&(o=D):o===D?m[0]===">"?(o=i??Y,h=-1):m[1]===void 0?h=-2:(h=o.lastIndex-m[2].length,d=m[1],o=m[3]===void 0?D:m[3]==='"'?ge:ue):o===ge||o===ue?o=D:o===pe||o===he?o=Y:(o=D,i=void 0);let y=o===D&&a[c+1].startsWith("/>")?" ":"";r+=o===Y?n+Qe:h>=0?(e.push(d),n.slice(0,h)+ve+n.slice(h)+j+y):n+j+(h===-2?c:y)}return[be(a,r+(a[t]||"<?>")+(s===2?"</svg>":s===3?"</math>":"")),e]},X=class a{constructor({strings:s,_$litType$:t},e){let i;this.parts=[];let r=0,o=0,c=s.length-1,n=this.parts,[d,m]=Xe(s,t);if(this.el=a.createElement(d,e),M.currentNode=this.el.content,t===2||t===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(i=M.nextNode())!==null&&n.length<c;){if(i.nodeType===1){if(i.hasAttributes())for(let h of i.getAttributeNames())if(h.endsWith(ve)){let f=m[o++],y=i.getAttribute(h).split(j),U=/([.?@])?(.*)/.exec(f);n.push({type:1,index:r,name:U[2],strings:y,ctor:U[1]==="."?St:U[1]==="?"?zt:U[1]==="@"?Ct:H}),i.removeAttribute(h)}else h.startsWith(j)&&(n.push({type:6,index:r}),i.removeAttribute(h));if(fe.test(i.tagName)){let h=i.textContent.split(j),f=h.length-1;if(f>0){i.textContent=ct?ct.emptyScript:"";for(let y=0;y<f;y++)i.append(h[y],Q()),M.nextNode(),n.push({type:2,index:++r});i.append(h[f],Q())}}}else if(i.nodeType===8)if(i.data===_e)n.push({type:2,index:r});else{let h=-1;for(;(h=i.data.indexOf(j,h+1))!==-1;)n.push({type:7,index:r}),h+=j.length-1}r++}}static createElement(s,t){let e=L.createElement("template");return e.innerHTML=s,e}};function B(a,s,t=a,e){if(s===k)return s;let i=e!==void 0?t._$Co?.[e]:t._$Cl,r=J(s)?void 0:s._$litDirective$;return i?.constructor!==r&&(i?._$AO?.(!1),r===void 0?i=void 0:(i=new r(a),i._$AT(a,t,e)),e!==void 0?(t._$Co??=[])[e]=i:t._$Cl=i),i!==void 0&&(s=B(a,i._$AS(a,s.values),i,e)),s}var Tt=class{constructor(s,t){this._$AV=[],this._$AN=void 0,this._$AD=s,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(s){let{el:{content:t},parts:e}=this._$AD,i=(s?.creationScope??L).importNode(t,!0);M.currentNode=i;let r=M.nextNode(),o=0,c=0,n=e[0];for(;n!==void 0;){if(o===n.index){let d;n.type===2?d=new tt(r,r.nextSibling,this,s):n.type===1?d=new n.ctor(r,n.name,n.strings,this,s):n.type===6&&(d=new At(r,this,s)),this._$AV.push(d),n=e[++c]}o!==n?.index&&(r=M.nextNode(),o++)}return M.currentNode=L,i}p(s){let t=0;for(let e of this._$AV)e!==void 0&&(e.strings!==void 0?(e._$AI(s,e,t),t+=e.strings.length-2):e._$AI(s[t])),t++}},tt=class a{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(s,t,e,i){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=s,this._$AB=t,this._$AM=e,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let s=this._$AA.parentNode,t=this._$AM;return t!==void 0&&s?.nodeType===11&&(s=t.parentNode),s}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(s,t=this){s=B(this,s,t),J(s)?s===p||s==null||s===""?(this._$AH!==p&&this._$AR(),this._$AH=p):s!==this._$AH&&s!==k&&this._(s):s._$litType$!==void 0?this.$(s):s.nodeType!==void 0?this.T(s):Je(s)?this.k(s):this._(s)}O(s){return this._$AA.parentNode.insertBefore(s,this._$AB)}T(s){this._$AH!==s&&(this._$AR(),this._$AH=this.O(s))}_(s){this._$AH!==p&&J(this._$AH)?this._$AA.nextSibling.data=s:this.T(L.createTextNode(s)),this._$AH=s}$(s){let{values:t,_$litType$:e}=s,i=typeof e=="number"?this._$AC(s):(e.el===void 0&&(e.el=X.createElement(be(e.h,e.h[0]),this.options)),e);if(this._$AH?._$AD===i)this._$AH.p(t);else{let r=new Tt(i,this),o=r.u(this.options);r.p(t),this.T(o),this._$AH=r}}_$AC(s){let t=me.get(s.strings);return t===void 0&&me.set(s.strings,t=new X(s)),t}k(s){Rt(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,e,i=0;for(let r of s)i===t.length?t.push(e=new a(this.O(Q()),this.O(Q()),this,this.options)):e=t[i],e._$AI(r),i++;i<t.length&&(this._$AR(e&&e._$AB.nextSibling,i),t.length=i)}_$AR(s=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);s!==this._$AB;){let e=ce(s).nextSibling;ce(s).remove(),s=e}}setConnected(s){this._$AM===void 0&&(this._$Cv=s,this._$AP?.(s))}},H=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(s,t,e,i,r){this.type=1,this._$AH=p,this._$AN=void 0,this.element=s,this.name=t,this._$AM=i,this.options=r,e.length>2||e[0]!==""||e[1]!==""?(this._$AH=Array(e.length-1).fill(new String),this.strings=e):this._$AH=p}_$AI(s,t=this,e,i){let r=this.strings,o=!1;if(r===void 0)s=B(this,s,t,0),o=!J(s)||s!==this._$AH&&s!==k,o&&(this._$AH=s);else{let c=s,n,d;for(s=r[0],n=0;n<r.length-1;n++)d=B(this,c[e+n],t,n),d===k&&(d=this._$AH[n]),o||=!J(d)||d!==this._$AH[n],d===p?s=p:s!==p&&(s+=(d??"")+r[n+1]),this._$AH[n]=d}o&&!i&&this.j(s)}j(s){s===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,s??"")}},St=class extends H{constructor(){super(...arguments),this.type=3}j(s){this.element[this.name]=s===p?void 0:s}},zt=class extends H{constructor(){super(...arguments),this.type=4}j(s){this.element.toggleAttribute(this.name,!!s&&s!==p)}},Ct=class extends H{constructor(s,t,e,i,r){super(s,t,e,i,r),this.type=5}_$AI(s,t=this){if((s=B(this,s,t,0)??p)===k)return;let e=this._$AH,i=s===p&&e!==p||s.capture!==e.capture||s.once!==e.once||s.passive!==e.passive,r=s!==p&&(e===p||i);i&&this.element.removeEventListener(this.name,this,e),r&&this.element.addEventListener(this.name,this,s),this._$AH=s}handleEvent(s){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,s):this._$AH.handleEvent(s)}},At=class{constructor(s,t,e){this.element=s,this.type=6,this._$AN=void 0,this._$AM=t,this.options=e}get _$AU(){return this._$AM._$AU}_$AI(s){B(this,s)}};var ti=Et.litHtmlPolyfillSupport;ti?.(X,tt),(Et.litHtmlVersions??=[]).push("3.3.3");var ye=(a,s,t)=>{let e=t?.renderBefore??s,i=e._$litPart$;if(i===void 0){let r=t?.renderBefore??null;e._$litPart$=i=new tt(s.insertBefore(Q(),r),r,void 0,t??{})}return i._$AI(a),i};var It=globalThis,z=class extends R{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let s=super.createRenderRoot();return this.renderOptions.renderBefore??=s.firstChild,s}update(s){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(s),this._$Do=ye(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return k}};z._$litElement$=!0,z.finalized=!0,It.litElementHydrateSupport?.({LitElement:z});var ei=It.litElementPolyfillSupport;ei?.({LitElement:z});(It.litElementVersions??=[]).push("4.2.2");var ii={attribute:!0,type:String,converter:V,reflect:!1,hasChanged:lt},si=(a=ii,s,t)=>{let{kind:e,metadata:i}=t,r=globalThis.litPropertyMetadata.get(i);if(r===void 0&&globalThis.litPropertyMetadata.set(i,r=new Map),e==="setter"&&((a=Object.create(a)).wrapped=!0),r.set(t.name,a),e==="accessor"){let{name:o}=t;return{set(c){let n=s.get.call(this);s.set.call(this,c),this.requestUpdate(o,n,a,!0,c)},init(c){return c!==void 0&&this.C(o,void 0,a,c),c}}}if(e==="setter"){let{name:o}=t;return function(c){let n=this[o];s.call(this,c),this.requestUpdate(o,n,a,!0,c)}}throw Error("Unsupported decorator location: "+e)};function C(a){return(s,t)=>typeof t=="object"?si(a,s,t):((e,i,r)=>{let o=i.hasOwnProperty(r);return i.constructor.createProperty(r,e),o?Object.getOwnPropertyDescriptor(i,r):void 0})(a,s,t)}function g(a){return C({...a,state:!0,attribute:!1})}var ht={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},ut=a=>(...s)=>({_$litDirective$:a,values:s}),K=class{constructor(s){}get _$AU(){return this._$AM._$AU}_$AT(s,t,e){this._$Ct=s,this._$AM=t,this._$Ci=e}_$AS(s,t){return this.update(s,t)}update(s,t){return this.render(...t)}};var b=ut(class extends K{constructor(a){if(super(a),a.type!==ht.ATTRIBUTE||a.name!=="class"||a.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(a){return" "+Object.keys(a).filter(s=>a[s]).join(" ")+" "}update(a,[s]){if(this.st===void 0){this.st=new Set,a.strings!==void 0&&(this.nt=new Set(a.strings.join(" ").split(/\s/).filter(e=>e!=="")));for(let e in s)s[e]&&!this.nt?.has(e)&&this.st.add(e);return this.render(s)}let t=a.element.classList;for(let e of this.st)e in s||(t.remove(e),this.st.delete(e));for(let e in s){let i=!!s[e];i===this.st.has(e)||this.nt?.has(e)||(i?(t.add(e),this.st.add(e)):(t.remove(e),this.st.delete(e)))}return k}});var xe="important",ri=" !"+xe,I=ut(class extends K{constructor(a){if(super(a),a.type!==ht.ATTRIBUTE||a.name!=="style"||a.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(a){return Object.keys(a).reduce((s,t)=>{let e=a[t];return e==null?s:s+`${t=t.includes("-")?t:t.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${e};`},"")}update(a,[s]){let{style:t}=a.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(s)),this.render(s);for(let e of this.ft)s[e]==null&&(this.ft.delete(e),e.includes("-")?t.removeProperty(e):t[e]=null);for(let e in s){let i=s[e];if(i!=null){this.ft.add(e);let r=typeof i=="string"&&i.endsWith(ri);e.includes("-")||r?t.setProperty(e,r?i.slice(0,-11):i,r?xe:""):t[e]=i}}return k}});var O=class extends z{};u([C({attribute:!1})],O.prototype,"hass",2);var gt=E`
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
`;var et="meal_planner",Dt="meal-planner-panel",it="meal-planner-card",$e="Karta: Posi\u0142ki na tydzie\u0144",we="Zaplanowane posi\u0142ki na najbli\u017Csze 7 dni.",Mt=["breakfast","lunch","dinner","snack"];function Lt(a,s,t={}){return a.callWS({type:`${et}/${s}`,...t})}function mt(a,s){return a.connection.subscribeMessage(t=>s(t.state),{type:`${et}/subscribe`})}function ke(a,s){return a.connection.subscribeMessage(t=>s(t.status),{type:`${et}/catalog_subscribe`})}async function Ot(a,s){return s.length?(await Lt(a,"sign_media",{paths:s})).urls:{}}async function Pt(a,s){let t=a.auth?.accessToken??a.auth?.data?.access_token,e=new FormData;e.append("file",s);let i=await fetch(`/api/${et}/upload`,{method:"POST",body:e,headers:t?{authorization:`Bearer ${t}`}:void 0});if(!i.ok)throw new Error(await i.text()||`upload failed (${i.status})`);let{path:r}=await i.json();return r}var vt={recipes:[],plan:[],tags:[]};function Te(a){return[...a.recipes].sort((s,t)=>s.title.localeCompare(t.title))}function A(a,s){return a.recipes.find(t=>t.id===s)}function ai(a){return[...new Set(a.recipes.flatMap(s=>s.tags))].sort()}function Nt(a){let s=a.tags.map(i=>i.name),t=new Set(s.map(i=>i.toLowerCase())),e=ai(a).filter(i=>!t.has(i.toLowerCase()));return[...s,...e]}function Se(a,s){return a.tags.find(e=>e.name.toLowerCase()===s.toLowerCase())?.color||P(s)}function oi(a){return`${a.getFullYear()}-${String(a.getMonth()+1).padStart(2,"0")}-${String(a.getDate()).padStart(2,"0")}`}function _t(){let a=[],s=new Date;for(let t=0;t<7;t++)a.push(oi(new Date(s.getFullYear(),s.getMonth(),s.getDate()+t)));return a}function Ft(a,s,t){return a.plan.find(e=>e.date===s&&e.slot===t)}function ze(a){let s=new Date(a+"T00:00:00");return Number.isNaN(s.getTime())?a:s.toLocaleDateString("pl",{weekday:"short",month:"short",day:"numeric"})}function ft(a,s){if(s===0)return"Dzi\u015B";if(s===1)return"Jutro";let t=new Date(a+"T00:00:00");return Number.isNaN(t.getTime())?a:t.toLocaleDateString("pl",{weekday:"long"})}function Ut(a){let s=new Date(a+"T00:00:00");return Number.isNaN(s.getTime())?a:s.toLocaleDateString("pl",{month:"short",day:"numeric"})}function ni(a){let s=Math.round(a*10)/10;return String(s)}function Ce(a,s){if(!s)return a;if(!a)return s;let t=a.toLowerCase(),e=s.toLowerCase();return t===e||t.endsWith(` ${e}`)?a:`${a} ${s}`}function Ae(a,s){let t=String(a.quantity).trim(),e=typeof a.quantity=="number"?a.quantity:Number(t),i=t===""||Number.isNaN(e)?t:ni(e*s);return Ce(i,a.unit)}function Ee(a){return Ce(String(a.quantity).trim(),a.unit)}var li=[["calories","kcal"],["protein","bia\u0142ko g"],["carbs","w\u0119glowodany g"],["fat","t\u0142uszcz g"]];function Re(a){return li.filter(([s])=>typeof a.nutrition?.[s]=="number").map(([s,t])=>({label:t,value:a.nutrition[s]}))}var q=["#4fd1c5","#7c93ff","#ff8a65","#ba68c8","#ffca42","#81c784","#4fc3f7","#f06292","#90a4ae"],Bt="#0d1013";function P(a){if(!a)return q[q.length-1];let s=0;for(let t=0;t<a.length;t++)s=s*31+a.charCodeAt(t)|0;return q[Math.abs(s)%q.length]}function T(a,s,t,e){let i=a%10,r=a%100;return a===1?s:i>=2&&i<=4&&(r<12||r>14)?t:e}var je=["AC","AD","AE","AF","AG","AI","AL","AM","AO","AQ","AR","AS","AT","AU","AW","AX","AZ","BA","BB","BD","BE","BF","BG","BH","BI","BJ","BL","BM","BN","BO","BQ","BR","BS","BT","BV","BW","BY","BZ","CA","CC","CD","CF","CG","CH","CI","CK","CL","CM","CN","CO","CP","CQ","CR","CU","CV","CW","CX","CY","CZ","DE","DG","DJ","DK","DM","DO","DZ","EC","EE","EG","EH","ER","ES","ET","FI","FJ","FK","FM","FO","FR","GA","GB","GD","GE","GF","GG","GH","GI","GL","GM","GN","GP","GQ","GR","GS","GT","GU","GW","GY","HK","HM","HN","HR","HT","HU","ID","IE","IL","IM","IN","IO","IQ","IR","IS","IT","JE","JM","JO","JP","KE","KG","KH","KI","KM","KN","KP","KR","KW","KY","KZ","LA","LB","LC","LI","LK","LR","LS","LT","LU","LV","LY","MA","MC","MD","ME","MF","MG","MH","MK","ML","MM","MN","MO","MP","MQ","MR","MS","MT","MU","MV","MW","MX","MY","MZ","NA","NC","NE","NF","NG","NI","NL","NO","NP","NR","NU","NZ","OM","PA","PE","PF","PG","PH","PK","PL","PM","PN","PR","PS","PT","PW","PY","QA","RE","RO","RS","RU","RW","SA","SB","SC","SD","SE","SG","SH","SI","SJ","SK","SL","SM","SN","SO","SR","SS","ST","SV","SX","SY","SZ","TA","TC","TD","TF","TG","TH","TJ","TK","TL","TM","TN","TO","TR","TT","TV","TW","TZ","UA","UG","UM","US","UY","UZ","VA","VC","VE","VG","VI","VN","VU","WF","WS","XK","YE","YT","ZA","ZM","ZW"];var ci=(()=>{try{return new Intl.DisplayNames(["pl"],{type:"region"})}catch{return}})();function W(a){if(!a)return"";try{return ci?.of(a)??a}catch{return a}}function st(a){return/^[A-Z]{2}$/.test(a)?String.fromCodePoint(...[...a].map(s=>127462+s.charCodeAt(0)-65)):""}function S(a){return a?`${st(a)} ${W(a)}`:""}var Ie;function Ht(){return Ie??=je.map(a=>({code:a,name:W(a)})).sort((a,s)=>a.name.localeCompare(s.name,"pl")),Ie}var bt;function di(){return bt??=(async()=>{let a=new URL("world.json",import.meta.url);a.search=new URL(import.meta.url).search;let s=await fetch(a);if(!s.ok)throw new Error(`HTTP ${s.status}`);return await s.json()})(),bt.catch(()=>bt=void 0),bt}var pi=10,hi=5,ui=a=>a<.5?4*a*a*a:1-(-2*a+2)**3/2,$=class extends z{constructor(){super(...arguments);this.counts={};this.selected=[];this.zoomTarget=null;this._world=null;this._error="";this._view=[0,0,1e3,500];this._hover=null;this._width=0;this._pulse="";this._pointers=new Map;this._press=null;this._pinch=null;this._frame=0;this._reset=()=>{this._world&&this._animateTo([0,0,this._world.w,this._world.h])};this._onPointerDown=t=>{if(t.button===0){if(t.currentTarget.setPointerCapture(t.pointerId),this._pointers.set(t.pointerId,{x:t.clientX,y:t.clientY}),cancelAnimationFrame(this._frame),this._pointers.size===1){let e=t.target.getAttribute("data-code")??"";this._press={x:t.clientX,y:t.clientY,view:this._view,code:e,moved:!1}}else if(this._pointers.size===2){let[e,i]=[...this._pointers.values()],[r,o]=this._toMap((e.x+i.x)/2,(e.y+i.y)/2);this._pinch={dist:Math.hypot(e.x-i.x,e.y-i.y),view:this._view,cx:r,cy:o},this._press=null}}};this._onPointerMove=t=>{if(t.pointerType==="mouse"&&!this._pointers.size){let h=t.target.getAttribute("data-code"),f=this.getBoundingClientRect();this._hover=h?{code:h,x:t.clientX-f.left,y:t.clientY-f.top,flip:t.clientX-f.left>f.width*.65}:null}if(!this._pointers.has(t.pointerId))return;if(this._pointers.set(t.pointerId,{x:t.clientX,y:t.clientY}),this._pinch&&this._pointers.size===2){let[h,f]=[...this._pointers.values()],y=Math.hypot(h.x-f.x,h.y-f.y)/(this._pinch.dist||1),[U,Fe,Jt,Xt]=this._pinch.view,{cx:te,cy:ee}=this._pinch,ie=Jt/y,se=Xt/y;this._view=this._clamp([te-(te-U)*ie/Jt,ee-(ee-Fe)*se/Xt,ie,se]);return}let e=this._press;if(!e)return;let i=t.clientX-e.x,r=t.clientY-e.y;if(!e.moved&&Math.hypot(i,r)<hi)return;e.moved=!0,this._hover=null;let[o,c,n,d]=e.view,m=n/(this._width||1);this._view=this._clamp([o-i*m,c-r*m,n,d])};this._onPointerUp=t=>{if(!this._pointers.delete(t.pointerId))return;let e=this._press;if(e&&!e.moved&&e.code&&t.type==="pointerup"){let i=t.shiftKey||t.ctrlKey||t.metaKey;this.dispatchEvent(new CustomEvent("country-click",{detail:{code:e.code,add:i},bubbles:!0,composed:!0}))}this._pointers.size<2&&(this._pinch=null),this._pointers.size||(this._press=null)};this._onWheel=t=>{if(!t.ctrlKey&&!t.metaKey)return;t.preventDefault();let[e,i]=this._toMap(t.clientX,t.clientY),r=Math.exp(-t.deltaY*.01),[o,c,n,d]=this._view,m=n/r,h=d/r;cancelAnimationFrame(this._frame),this._view=this._clamp([e-(e-o)*m/n,i-(i-c)*h/d,m,h])}}connectedCallback(){super.connectedCallback(),di().then(t=>{this._world=t,this._view=[0,0,t.w,t.h],this.zoomTarget&&this._zoomTo(this.zoomTarget.code)},t=>this._error=t instanceof Error?t.message:String(t)),this._resize=new ResizeObserver(([t])=>this._width=t.contentRect.width),this._resize.observe(this)}disconnectedCallback(){super.disconnectedCallback(),this._resize?.disconnect(),cancelAnimationFrame(this._frame)}updated(t){t.has("zoomTarget")&&this.zoomTarget&&this._world&&this._zoomTo(this.zoomTarget.code)}_clamp([t,e,i]){let r=this._world,o=Math.min(r.w,Math.max(r.w/pi,i)),c=o*r.h/r.w;return[Math.min(Math.max(t,0),r.w-o),Math.min(Math.max(e,0),r.h-c),o,c]}_animateTo(t,e=650){cancelAnimationFrame(this._frame);let i=this._view,r=this._clamp(t),o=performance.now(),c=n=>{let d=Math.min(1,(n-o)/e),m=ui(d);this._view=i.map((h,f)=>h+(r[f]-h)*m),d<1&&(this._frame=requestAnimationFrame(c))};this._frame=requestAnimationFrame(c)}_zoomTo(t){let e=this._world,i=e?.countries.find(y=>y.c===t);if(this._pulse=t,!e||!i)return;let[r,o,c,n]=i.b,d=Math.max((c-r)*2.6,(n-o)*2.6*e.w/e.h,e.w/6),m=d*e.h/e.w,[h,f]=[(r+c)/2,(o+n)/2];this._animateTo([h-d/2,f-m/2,d,m],800)}_zoomBy(t,e,i){let[r,o,c,n]=this._view,d=e??r+c/2,m=i??o+n/2,h=c/t,f=n/t;this._animateTo([d-(d-r)*h/c,m-(m-o)*f/n,h,f],220)}_toMap(t,e){let r=this.renderRoot.querySelector("svg").getBoundingClientRect(),[o,c,n,d]=this._view;return[o+(t-r.left)/r.width*n,c+(e-r.top)/r.height*d]}get _unitsPerPx(){return this._width?this._view[2]/this._width:1}render(){if(this._error)return l`<div class="msg">Nie udało się wczytać mapy (${this._error}).</div>`;let t=this._world;if(!t)return l`<div class="msg">Wczytuję mapę…</div>`;let e=this.counts,i=Math.max(1,...Object.values(e)),r=Math.log1p(i),o=h=>`color-mix(in srgb, var(--primary-color) ${Math.round(22+70*(Math.log1p(h)/r))}%, var(--card-background-color))`,c=this._view[2]<t.w-.5,n=3.4*this._unitsPerPx,d=this._hover,m=d?e[d.code]??0:0;return l`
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
          ${t.land.map(h=>dt`<path class="land" d=${h}></path>`)}
          ${t.countries.map(h=>{let f=e[h.c]??0,y=["country",f?"has":"none",this.selected.includes(h.c)?"sel":"",this._pulse===h.c?"pulse":"",d?.code===h.c?"hover":""].join(" ");return dt`<path class=${y} d=${h.d} data-code=${f?h.c:p}
              style=${f?`fill: ${o(f)}`:""}></path>`})}
          ${t.countries.filter(h=>h.s&&e[h.c]).map(h=>dt`<circle
                class=${`dot ${this.selected.includes(h.c)?"sel":""} ${this._pulse===h.c?"pulse":""}`}
                cx=${h.p[0]} cy=${h.p[1]} r=${n} data-code=${h.c}
                style=${`fill: ${o(e[h.c])}`}></circle>`)}
        </svg>
        ${d?l`<div
              class=${d.flip?"tip flip":"tip"}
              style=${`left: ${d.x}px; top: ${d.y}px`}
              role="presentation"
            >
              ${S(d.code)} ·
              ${m} ${T(m,"danie","dania","da\u0144")}
            </div>`:p}
        <div class="zoom">
          <button aria-label="Przybliż" title="Przybliż" @click=${()=>this._zoomBy(1.8)}>+</button>
          <button aria-label="Oddal" title="Oddal" @click=${()=>this._zoomBy(1/1.8)}>−</button>
          ${c?l`<button aria-label="Cały świat" title="Cały świat" @click=${this._reset}>⤢</button>`:p}
        </div>
      </div>
    `}};$.styles=E`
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
  `,u([C({attribute:!1})],$.prototype,"counts",2),u([C({attribute:!1})],$.prototype,"selected",2),u([C({attribute:!1})],$.prototype,"zoomTarget",2),u([g()],$.prototype,"_world",2),u([g()],$.prototype,"_error",2),u([g()],$.prototype,"_view",2),u([g()],$.prototype,"_hover",2),u([g()],$.prototype,"_width",2),u([g()],$.prototype,"_pulse",2);customElements.get("meal-planner-world-map")||customElements.define("meal-planner-world-map",$);var gi=["recipes","discover","planner","shopping"],mi={recipes:"Przepisy",discover:"Odkrywaj",planner:"Plan",shopping:"Zakupy"},De=()=>({countries:[],tags:[],sources:[],include:[],exclude:[],maxMinutes:0,sort:"default",seed:vi()}),Kt=a=>a.charAt(0).toUpperCase()+a.slice(1);function vi(){return Math.floor(Date.now()/864e5)}var _i=48,Me=14,fi=5,Ne="meal_planner.discover.";function qt(a,s){try{let t=localStorage.getItem(Ne+a);return t===null?s:JSON.parse(t)}catch{return s}}function Wt(a,s){try{localStorage.setItem(Ne+a,JSON.stringify(s))}catch{}}var Le=window.matchMedia?.("(min-width: 640px)").matches??!0,bi=window.matchMedia?.("(pointer: coarse)").matches??!1,Gt=10,Oe=[{key:"mine",label:"Moje"},{key:"mealdb",label:"Przepisy"},{key:"wikidata",label:"Pomys\u0142y"}],Zt={mine:"M\xF3j",mealdb:"Przepis",wikidata:"Pomys\u0142"},yi=[0,15,30,45,60,90],yt={breakfast:"\u015Aniadanie",lunch:"Obiad",dinner:"Kolacja",snack:"Przek\u0105ska"},Vt="Ten tydzie\u0144",xi={"json-ld":"dane przepisu",microdata:"znaczniki przepisu",ai:"tekst, przez AI"};function x(a){return a instanceof Error?a.message:a&&typeof a=="object"&&"message"in a?String(a.message):String(a)}var xt=()=>({name:"",quantity:"",unit:"",category:""}),rt=()=>({title:"",tags:[],servings:2,photos:[],ingredients:[xt()],stepsText:"",description:"",prepMinutes:0,cookMinutes:0,nutrition:{},sourceUrl:"",country:"",importedPhotos:[],origin:{}}),_=(a,s=20,t=2.2)=>l`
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
    <path d=${a}></path>
  </svg>
`,Yt=l`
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
`,w="M6 6l12 12M18 6L6 18",$i="M4 6h16M7 12h10M10 18h4",wi="M12 21a9 9 0 100-18 9 9 0 000 18zM3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 010 18M12 3a14 14 0 000 18",ki="M6 9l6 6 6-6",Ti="M6 15l6-6 6 6",Si="M16 4h4v4M4 20l16-16M20 16v4h-4M15 15l5 5M4 4l5 5",N="M12 5v14M5 12h14",Qt="M19 13H5v-2h14v2Z",zi="M4 12.5l5 5L20 6.5",Ci="M15 6l-6 6 6 6",Ai="M9 6l6 6-6 6",Pe="M5 7h14M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",Ei="M4 20h4l10-10-4-4L4 16v4zM14.5 5.5l4 4",Ri="M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.6 1.6 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.6 1.6 0 00-2.7 1.1V21a2 2 0 11-4 0v-.1A1.6 1.6 0 006.9 19.4l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.6 1.6 0 00-1.1-2.7H3a2 2 0 110-4h.1A1.6 1.6 0 004.6 6.9l-.1-.1a2 2 0 112.8-2.8l.1.1a1.6 1.6 0 002.7-1.1V3a2 2 0 114 0v.1a1.6 1.6 0 002.7 1.1l.1-.1a2 2 0 112.8 2.8l-.1.1a1.6 1.6 0 001.1 2.7H21a2 2 0 110 4h-.1a1.6 1.6 0 00-1.5 1z",v=class extends O{constructor(){super(...arguments);this.narrow=!1;this._state=vt;this._tab="recipes";this._sheet=null;this._toast="";this._query="";this._tagFilter="";this._pickerQuery="";this._pickerTag="";this._pickerCatalog=[];this._pickerCatalogTotal=0;this._pickerCatalogLoading=!1;this._catalogDownloading=!1;this._adoptingRef="";this._dQuery="";this._dFilters=De();this._dItems=[];this._dTotal=0;this._dFacets=null;this._dStatus=null;this._dLoading=!1;this._dError="";this._dFiltersOpen=Le;this._dMapOpen=qt("mapOpen",Le);this._dFullOnly=qt("fullOnly",!0);this._dFocus=null;this._dRolled="";this._dRolling=!1;this._dAllCountries=!1;this._askText="";this._askIdeas=!1;this._asking=!1;this._askResult=null;this._writingRef="";this._dAllTags=!1;this._dIncludeDraft="";this._dExcludeDraft="";this._dish=null;this._dishError="";this._detailServings=null;this._galleryIndex=0;this._busy=!1;this._draft=rt();this._importUrl="";this._importing=!1;this._importSource="";this._importUsedAi=!1;this._importWarnings=[];this._cookStep=0;this._screenAwake=!1;this._newTag="";this._editingTag=null;this._items=[];this._checked=[];this._exporting=!1;this._signed={};this._pickerSeq=0;this._dSeq=0;this._dRecipeCount=-1;this._dTranslated=-1;this._week=_t();this._closeSheet=()=>{this._sheet?.kind==="add"&&this._discardDraftPhotos(),this._sheet?.kind==="cook"&&this._releaseWakeLock(),this._sheet=null,this._busy=!1};this._export=async()=>{if(!this.hass||this._exporting)return;let t=this._activeChecked;this._exporting=!0;try{let i=(await this.hass.callWS({type:"call_service",domain:"meal_planner",service:"export_to_shopping",service_data:{start_date:this._week[0],end_date:this._week[6],list:Vt,exclude:t},return_response:!0}))?.response?.item_count??0;this._showToast(`Wyeksportowano pozycje: ${i} \u2192 \u201E${Vt}\u201D`),this._checked=this._items.map(r=>r.key)}catch(e){this._showToast(`Eksport nie powi\xF3d\u0142 si\u0119: ${x(e)}`)}finally{this._exporting=!1}};this._addTag=async()=>{let t=this._newTag.trim();t&&await this._tagOp(this._call("add_tag",{name:t}),`Added \u201C${t}\u201D`)&&(this._newTag="")};this._addDraftPhotos=async()=>{let t=await this._pickFiles(!0);t.length&&this._patchDraft({photos:[...this._draft.photos,...t.map(e=>({file:e,url:URL.createObjectURL(e)}))]})};this._runImport=async()=>{let t=this._importUrl.trim();if(!(!t||this._importing)){this._importing=!0,this._importWarnings=[],this._importSource="",this._importUsedAi=!1;try{await this._applyImport(await this._call("import_url",{url:t}))}catch(e){this._showToast(`Import nie powi\xF3d\u0142 si\u0119: ${x(e)}`)}finally{this._importing=!1}}};this._saveRecipe=async()=>{if(!this.hass)return;let t=this._draft,e=t.title.trim();if(!(!e||this._busy)){this._busy=!0;try{let i=[...t.importedPhotos];for(let r of t.photos)i.push(await Pt(this.hass,r.file));await this._call("add_recipe",{title:e,tags:t.tags,servings:t.servings,photos:i,ingredients:t.ingredients.filter(r=>r.name.trim()).map(r=>({name:r.name.trim(),quantity:r.quantity.trim(),unit:r.unit.trim(),category:r.category.trim()})),steps:t.stepsText.split(`
`).map(r=>r.trim()).filter(Boolean),...t.description?{description:t.description}:{},...t.prepMinutes?{prep_minutes:t.prepMinutes}:{},...t.cookMinutes?{cook_minutes:t.cookMinutes}:{},...Object.keys(t.nutrition).length?{nutrition:t.nutrition}:{},...t.sourceUrl?{source_url:t.sourceUrl}:{},...t.country?{country:t.country}:{},...t.origin.ref?{origin:t.origin}:{}}),this._discardDraftPhotos(),this._draft=rt(),this._resetImport(),this._sheet=null,this._showToast(`Dodano \u201E${e}\u201D do przepis\xF3w`)}catch(i){this._showToast(`Nie uda\u0142o si\u0119 zapisa\u0107: ${x(i)}`)}finally{this._busy=!1}}}}connectedCallback(){super.connectedCallback(),this._maybeSubscribe()}disconnectedCallback(){super.disconnectedCallback(),this._unsub?.then(t=>t()),this._unsub=void 0,this._catalogUnsub?.then(t=>t()),this._catalogUnsub=void 0,clearTimeout(this._toastTimer),clearTimeout(this._pickerTimer),clearTimeout(this._dTimer),this._releaseWakeLock(),this._discardDraftPhotos()}willUpdate(t){t.has("hass")&&this._maybeSubscribe()}_maybeSubscribe(){!this.hass||this._unsub||(this._unsub=mt(this.hass,t=>this._onState(t)))}_onState(t){this._state=t,this._signPhotos(t),this._tab==="shopping"&&this._loadAggregate(),this._tab==="discover"&&t.recipes.length!==this._dRecipeCount&&this._queueDiscover(0)}async _signPhotos(t){if(!this.hass)return;let e=t.recipes.flatMap(i=>i.photos).filter(i=>!(i in this._signed));if(e.length)try{let i=await Ot(this.hass,[...new Set(e)]);this._signed={...this._signed,...i}}catch{}}_call(t,e){return this.hass?Lt(this.hass,t,e):Promise.resolve(void 0)}_showToast(t){clearTimeout(this._toastTimer),this._toast=t;let e=Math.max(2600,t.length*55);this._toastTimer=window.setTimeout(()=>this._toast="",e)}_pickFiles(t){return new Promise(e=>{let i=document.createElement("input");i.type="file",i.accept="image/*",i.multiple=t,i.addEventListener("change",()=>e([...i.files??[]]),{once:!0}),i.addEventListener("cancel",()=>e([]),{once:!0}),i.click()})}_discardDraftPhotos(){this._draft.photos.forEach(t=>URL.revokeObjectURL(t.url))}_photo(t,e,i){let r=t?this._signed[t]:void 0;if(r)return l`<img class="photo" src=${r} alt=${i} loading="lazy" />`;let o=P(e),c=`repeating-linear-gradient(135deg, ${o}, ${o} 12px,
      color-mix(in srgb, ${o} 78%, #000) 12px, color-mix(in srgb, ${o} 78%, #000) 24px)`;return l`<div class="photo placeholder" style=${I({background:c})}></div>`}_tagPill(t){return l`<span
      class="tag"
      style=${I({background:Se(this._state,t),color:Bt})}
      >${t}</span
    >`}get _detailRecipe(){return this._sheet?.kind==="detail"||this._sheet?.kind==="place"?A(this._state,this._sheet.recipeId):void 0}_filtered(t,e){let i=t.trim().toLowerCase();return Te(this._state).filter(r=>(!e||r.tags.includes(e))&&(!i||r.title.toLowerCase().includes(i)||r.tags.some(o=>o.includes(i))))}_meta(t){let e=t.prep_minutes+t.cook_minutes,i=`${t.servings} ${T(t.servings,"porcja","porcje","porcji")}`;return[S(t.country),i,e?`${e} min`:""].filter(Boolean).join(" \xB7 ")}_countrySelect(t,e,i){return l`<select
      class="input country-select"
      aria-label=${i}
      @change=${r=>e(r.target.value)}
    >
      <option value="" ?selected=${!t}>— nie wybrano —</option>
      ${Ht().map(r=>l`<option value=${r.code} ?selected=${r.code===t}>
            ${st(r.code)} ${r.name}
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
          ${_(Ri,22,2)}
        </button>
      </div>

      <div class="tabs" role="tablist">
        ${gi.map(t=>l`<button
            class=${b({tab:!0,active:this._tab===t})}
            role="tab"
            aria-selected=${this._tab===t}
            @click=${()=>this._selectTab(t)}
          >
            ${mi[t]}
          </button>`)}
      </div>

      <div class="content">
        <div class=${b({inner:!0,wide:this._tab==="discover"})}>
          ${this._tab==="recipes"?this._renderRecipes():this._tab==="discover"?this._renderDiscover():this._tab==="planner"?this._renderPlanner():this._renderShopping()}
        </div>
      </div>

      ${this._tab==="shopping"&&this._items.length?this._renderExportBar():p}
      ${this._tab==="recipes"&&!this._sheet?this._renderFab():p}
      ${this._sheet&&this._sheet.kind!=="cook"?l`<div class="backdrop" @click=${this._closeSheet}></div>`:p}
      ${this._renderSheet()}
      ${this._toast?l`<div class="toast" role="status">${this._toast}</div>`:p}
    `}_selectTab(t){this._tab=t,this._sheet=null,t==="shopping"&&this._loadAggregate();let e=this._dFacets===null||this._dStatus&&this._catalogBusy(this._dStatus);t==="discover"&&e&&this._searchDiscover(),t==="discover"&&this._watchCatalog()}_renderFab(){return l`<button
      class="fab"
      title="Dodaj przepis"
      aria-label="Dodaj przepis"
      @click=${()=>{this._draft=rt(),this._resetImport(),this._sheet={kind:"add"}}}
    >
      ${_(N,24,2.6)}
    </button>`}_renderRecipes(){let t=this._filtered(this._query,this._tagFilter);return l`
      <div class="search">
        ${Yt}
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
    </div>`:p}_openDetail(t){this._sheet={kind:"detail",recipeId:t.id},this._detailServings=t.servings,this._galleryIndex=0}get _dActiveCount(){let t=this._dFilters;return t.countries.length+t.tags.length+t.sources.length+t.include.length+t.exclude.length+(t.maxMinutes?1:0)}_patchFilters(t){this._dFilters={...this._dFilters,...t},this._dFocus&&!this._dFilters.countries.includes(this._dFocus.code)&&(this._dFocus=null),this._queueDiscover(0)}_pickCountry(t,e=!1){let i=this._dFilters.countries,r;e?r=i.includes(t)?i.filter(o=>o!==t):[...i,t]:r=i.length===1&&i[0]===t?[]:[t],this._patchFilters({countries:r})}async _rollCountry(){if(!this._dRolling){this._dRolling=!0;try{let t=this._dFilters,i=this._dFullOnly?["mine","mealdb"]:t.sources,r=this._dFacets?.country??{};(!(i.length===t.sources.length&&i.every(h=>t.sources.includes(h)))||!this._dFacets)&&(r=(await this._call("catalog_search",{...this._searchParams({...t,sources:i}),limit:0}))?.facets.country??{});let c=Object.keys(r).filter(h=>r[h]>0);if(!c.length){this._showToast("\u017Baden kraj nie ma da\u0144 przy tych filtrach.");return}let n=qt("rolled",[]),d=c.filter(h=>!n.includes(h)&&!t.countries.includes(h));d.length||(d=c.length>1?c.filter(h=>h!==n[0]):c);let m=d[Math.floor(Math.random()*d.length)];Wt("rolled",[m,...n.filter(h=>h!==m)].slice(0,fi)),this._dRolled=m,this._patchFilters({countries:[m],sources:i}),this._dFocus={code:m,seq:(this._dFocus?.seq??0)+1}}catch(t){this._showToast(`Nie uda\u0142o si\u0119 wylosowa\u0107: ${x(t)}`)}finally{this._dRolling=!1}}}async _rollDish(){try{let e=(await this._call("catalog_search",{...this._searchParams(),sort:"random",seed:Math.floor(Math.random()*2147483648),offset:0,limit:1}))?.items[0];e?this._openDish(e):this._showToast("Nic nie pasuje do filtr\xF3w.")}catch(t){this._showToast(`Nie uda\u0142o si\u0119 wylosowa\u0107: ${x(t)}`)}}_toggleMap(){this._dMapOpen=!this._dMapOpen,Wt("mapOpen",this._dMapOpen)}_renderMapSection(){let t=this._dFacets?.country??{};return l`
      <div class="map-bar">
        <button class="map-toggle" aria-expanded=${this._dMapOpen} @click=${()=>this._toggleMap()}>
          ${_(wi,18,2)}
          <span>Mapa kuchni</span>
          ${_(this._dMapOpen?Ti:ki,16,2.4)}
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
              ${bi?"Im ciemniejszy kraj, tym wi\u0119cej da\u0144. Dotknij kraj, aby je pokaza\u0107; dwa palce przybli\u017Caj\u0105.":"Im ciemniejszy kraj, tym wi\u0119cej da\u0144. Kliknij kraj, aby je pokaza\u0107; Shift + klik dodaje kolejny. Ctrl + k\xF3\u0142ko przybli\u017Ca."}
            </div>`:p}
      ${this._renderCountryStrip(t)}
      ${this._renderRollBanner()}
    `}_renderCountryStrip(t){let e=this._dFilters.countries,i=Object.entries(t).filter(([o,c])=>c>0&&!e.includes(o)).sort((o,c)=>c[1]-o[1]||W(o[0]).localeCompare(W(c[0]),"pl"));if(!i.length&&!e.length)return p;let r=this._dAllCountries?i:i.slice(0,Me);return l`<div class=${b({"chips country-strip":!0,wrap:this._dAllCountries})}>
      ${e.map(o=>this._facetChip(S(o),t[o]??0,!0,()=>this._pickCountry(o,!0)))}
      ${r.map(([o,c])=>this._facetChip(S(o),c,!1,()=>this._pickCountry(o)))}
      ${i.length>Me?l`<button class="link-btn strip-more" @click=${()=>this._dAllCountries=!this._dAllCountries}>
            ${this._dAllCountries?"mniej":`wszystkie kraje (${i.length+e.length})`}
          </button>`:p}
    </div>`}_renderRollBanner(){let t=this._dRolled,e=this._dFilters;if(!t||e.countries.length!==1||e.countries[0]!==t)return p;let i=this._dTotal;return l`<div class="roll-banner" role="status">
      <span class="roll-flag" aria-hidden="true">${st(t)}</span>
      <div class="roll-text">
        <div class="roll-title">Wylosowano: ${W(t)}</div>
        <div class="sub">
          ${this._dLoading?"Szukam da\u0144\u2026":`${i} ${T(i,"danie","dania","da\u0144")} do odkrycia`}
        </div>
      </div>
      <button class="btn secondary roll-dish" ?disabled=${!i} @click=${()=>this._rollDish()}>
        Losuj danie
      </button>
      <button class="link-btn" ?disabled=${this._dRolling} @click=${()=>this._rollCountry()}>
        Jeszcze raz
      </button>
    </div>`}_clearFilters(){let{sort:t,seed:e}=this._dFilters;this._dFilters={...De(),sort:t,seed:e},this._dIncludeDraft="",this._dExcludeDraft="",this._queueDiscover(0)}_queueDiscover(t=250){clearTimeout(this._dTimer),this._dTimer=window.setTimeout(()=>void this._searchDiscover(),t)}_catalogBusy(t){return Object.values(t.sources).some(e=>e.refreshing&&e.count===0)}_watchCatalog(){!this.hass||this._catalogUnsub||(this._catalogUnsub=ke(this.hass,t=>{this._dStatus=t;let e=t.i18n?.translated??0;this._dTranslated>=0&&e!==this._dTranslated&&this._tab==="discover"&&(this._dTranslated=e,this._queueDiscover(800))}),this._catalogUnsub.catch(()=>this._catalogUnsub=void 0))}_suggestFilters(){let t=this._dFilters;return{countries:t.countries,tags:t.tags,sources:t.sources,include:t.include,exclude:t.exclude,...t.maxMinutes?{max_minutes:t.maxMinutes}:{}}}async _ask(){let t=this._askText.trim();if(!(!t||this._asking)){this._asking=!0;try{this._askResult=await this._call("catalog_suggest",{text:t,include_ideas:this._askIdeas,...this._suggestFilters()})}catch(e){this._showToast(`Nie uda\u0142o si\u0119: ${x(e)}`)}finally{this._asking=!1}}}_renderAskBox(){let t=!!this._dStatus?.ai_entity,e=this._dActiveCount;return l`<div class="ask">
      <label class="ask-label" for="ask-input">✨ Na co masz ochotę?</label>
      <div class="ask-row">
        <input
          id="ask-input"
          class="input"
          maxlength="300"
          placeholder="np. coś rozgrzewającego z ciecierzycą, bez mięsa, na szybko"
          .value=${this._askText}
          @input=${i=>this._askText=i.target.value}
          @keydown=${i=>i.key==="Enter"&&this._ask()}
        />
        <button
          class="btn primary"
          ?disabled=${!this._askText.trim()||this._asking}
          @click=${()=>this._ask()}
        >
          ${this._asking?"Szukam\u2026":"Zaproponuj"}
        </button>
      </div>
      <div class="ask-foot">
        <label class="full-only">
          <input
            type="checkbox"
            .checked=${this._askIdeas}
            @change=${i=>this._askIdeas=i.target.checked}
          />
          także pomysły bez przepisu
        </label>
        <span class="sub">
          ${t?"Propozycje od AI":"Bez AI: dopasowanie po s\u0142owach"}${e?` \xB7 uwzgl\u0119dniam filtry (${e})`:""}
        </span>
      </div>
      ${this._askResult?this._renderSuggestions(this._askResult):p}
    </div>`}_renderSuggestions(t){return l`<div class="suggestions" aria-live="polite">
      <div class="suggest-head">
        <span class="field-label">${t.used_ai?"Propozycje AI":"Pasuj\u0105ce dania"}</span>
        <button class="icon-btn" aria-label="Zamknij propozycje" @click=${()=>this._askResult=null}>
          ${_(w,14,2.4)}
        </button>
      </div>
      ${t.notice?l`<div class="notice">${t.notice}</div>`:p}
      ${t.items.length?t.items.map(e=>l`<div
              class="suggest-row"
              role="button"
              tabindex="0"
              @click=${()=>this._openDish(e)}
              @keydown=${i=>i.key==="Enter"&&this._openDish(e)}
            >
              <span class="pick-thumb">${this._catalogThumb(e)}</span>
              <div class="pick-main">
                <div class="pick-title">${e.title}</div>
                <div class="sub">
                  ${[this._countriesLabel(e.countries),Zt[e.source],this._minutesLabel(e)].filter(Boolean).join(" \xB7 ")}
                </div>
                <div class="suggest-reason">${e.reason}</div>
              </div>
              ${e.has_recipe?l`<button
                    class="dish-plan inline"
                    aria-label=${`Dodaj \u201E${e.title}\u201D do planu`}
                    @click=${i=>{i.stopPropagation(),this._placeDish(e)}}
                  >
                    ${_(N,15,2.8)} Do planu
                  </button>`:p}
            </div>`):l`<div class="empty small">Nic nie pasuje. Opisz to inaczej albo zdejmij filtry.</div>`}
    </div>`}_minutesLabel(t){return t.minutes?`${t.minutes_est?"~":""}${t.minutes} min`:""}async _writeIdeaRecipe(t){if(!this._writingRef){this._writingRef=t.ref;try{let e=await this._call("catalog_idea_recipe",{ref:t.ref});this._draft=rt(),this._resetImport(),await this._applyImport(e),this._sheet={kind:"add"}}catch(e){this._showToast(`AI nie napisa\u0142o przepisu: ${x(e)}`)}finally{this._writingRef=""}}}_searchParams(t=this._dFilters){let e=this._dQuery.trim();return{query:e,countries:t.countries,tags:t.tags,sources:t.sources,include:t.include,exclude:t.exclude,...t.maxMinutes?{max_minutes:t.maxMinutes}:{},sort:t.sort==="default"&&!e?"random":t.sort,seed:t.seed}}async _searchDiscover(t=!1){if(!this.hass)return;clearTimeout(this._dTimer);let e=++this._dSeq;this._dLoading=!0,this._dRecipeCount=this._state.recipes.length;try{let i=await this._call("catalog_search",{...this._searchParams(),offset:t?this._dItems.length:0,limit:_i});if(!i||e!==this._dSeq)return;this._dItems=t?[...this._dItems,...i.items]:i.items,this._dTotal=i.total,this._dFacets=i.facets,this._dStatus=i.status,this._dTranslated=i.status.i18n?.translated??0,this._dError="",this._catalogBusy(i.status)&&this._tab==="discover"&&(this._dTimer=window.setTimeout(()=>void this._searchDiscover(),5e3))}catch(i){e===this._dSeq&&(this._dError=x(i))}finally{e===this._dSeq&&(this._dLoading=!1)}}async _retryCatalog(){try{await this._call("catalog_refresh",{force:!0})}catch(t){this._showToast(`Nie uda\u0142o si\u0119: ${x(t)}`)}this._queueDiscover(1e3)}_renderDiscover(){let t=this._dActiveCount;return l`
      ${this._renderAskBox()}
      <div class="discover-bar">
        <div class="search">
          ${Yt}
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
                ${_(w,14,2.4)}
              </button>`:p}
        </div>
        <button
          class=${b({"filter-toggle":!0,active:this._dFiltersOpen})}
          aria-expanded=${this._dFiltersOpen}
          @click=${()=>this._dFiltersOpen=!this._dFiltersOpen}
        >
          ${_($i,18,2.4)}
          <span>Filtry</span>
          ${t?l`<span class="count-badge">${t}</span>`:p}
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
      ${t}${e!==void 0?l`<span class="chip-count">${e}</span>`:p}
    </button>`}_removableChip(t,e){return l`<button class="chip active removable" @click=${e}>
      ${t} ${_(w,12,2.8)}
      <span class="visually-hidden">— usuń filtr</span>
    </button>`}_renderDiscoverFilters(){let t=this._dFilters,e=this._dFacets,i=(n,d)=>n.includes(d)?n.filter(m=>m!==d):[...n,d],r=Object.entries(e?.tag??{}),o=this._dAllTags?r:r.filter(([n],d)=>d<Gt||t.tags.includes(n)),c=t.tags.filter(n=>!r.some(([d])=>d===n));return l`<div class="filters">
      <div class="filter-row">
        <span class="filter-label">Źródło</span>
        <div class="chips wrap">
          ${Oe.map(({key:n,label:d})=>this._facetChip(d,e?.source[n]??0,t.sources.includes(n),()=>this._patchFilters({sources:i(t.sources,n)})))}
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
          ${o.map(([n,d])=>this._facetChip(Kt(n),d,t.tags.includes(n),()=>this._patchFilters({tags:i(t.tags,n)})))}
          ${r.length>Gt?l`<button class="link-btn" @click=${()=>this._dAllTags=!this._dAllTags}>
                ${this._dAllTags?"mniej":`wi\u0119cej (${r.length-Gt})`}
              </button>`:p}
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
          ${yi.map(n=>l`<option value=${n} ?selected=${t.maxMinutes===n}>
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
          ${_(Si,18,2.2)}
        </button>
      </div>
      ${t.maxMinutes?l`<div class="sub filter-hint">
            ${this._dStatus?.i18n?.translated?"Czas da\u0144 z katalogu to szacunek AI (oznaczony ~); pomys\u0142y bez przepisu nie maj\u0105 czasu.":"Katalog nie podaje czasu, wi\u0119c ten filtr zostawia tylko Twoje przepisy."}
          </div>`:p}
      ${this._dActiveCount?l`<button class="link-btn" @click=${()=>this._clearFilters()}>Wyczyść filtry</button>`:p}
    </div>`}_renderActiveFilters(){let t=this._dFilters;if(!this._dActiveCount)return p;let e=(i,r)=>()=>this._patchFilters({[i]:t[i].filter(o=>o!==r)});return l`<div class="chips active-filters">
      ${t.sources.map(i=>this._removableChip(Oe.find(r=>r.key===i)?.label??i,e("sources",i)))}
      ${t.countries.map(i=>this._removableChip(S(i),e("countries",i)))}
      ${t.tags.map(i=>this._removableChip(Kt(i),e("tags",i)))}
      ${t.include.map(i=>this._removableChip(`\u2713 ${i}`,e("include",i)))}
      ${t.exclude.map(i=>this._removableChip(`\u2715 ${i}`,e("exclude",i)))}
      ${t.maxMinutes?this._removableChip(`do ${t.maxMinutes} min`,()=>this._patchFilters({maxMinutes:0})):p}
    </div>`}_countryFilterSelect(){let t=this._dFacets?.country??{},e=Ht().filter(i=>t[i.code]&&!this._dFilters.countries.includes(i.code));return l`<select
      class="input filter-select country-filter"
      aria-label="Dodaj kraj do filtra"
      ?disabled=${!e.length}
      @change=${i=>{let r=i.target,o=r.value;r.value="",o&&this._patchFilters({countries:[...this._dFilters.countries,o]})}}
    >
      <option value="" selected>+ kraj${e.length?` (${e.length})`:""}</option>
      ${e.map(i=>l`<option value=${i.code}>${st(i.code)} ${i.name} (${t[i.code]})</option>`)}
    </select>`}_termFilter(t,e,i){let r=this._dFilters[t],o=t==="include"?"_dIncludeDraft":"_dExcludeDraft",c=n=>{let d=n.value.split(",").map(m=>m.trim().toLowerCase()).filter(m=>m&&!r.includes(m));this[o]="",n.value="",d.length&&this._patchFilters({[t]:[...r,...d]})};return l`<div class="term-filter">
      <input
        class="input"
        placeholder=${e}
        aria-label=${t==="include"?"Sk\u0142adniki, kt\xF3re masz":"Sk\u0142adniki, kt\xF3rych nie chcesz"}
        .value=${this[o]}
        @input=${n=>this[o]=n.target.value}
        @change=${n=>c(n.target)}
      />
      ${r.map(n=>this._removableChip(`${i} ${n}`,()=>this._patchFilters({[t]:r.filter(d=>d!==n)})))}
    </div>`}_renderDiscoverResults(){let t=this._dStatus,e=t?Object.values(t.sources):[],i=!!t&&this._catalogBusy(t),r=!!t&&!i&&e.every(m=>!m.count)&&e.some(m=>m.error),o=this._dItems,c=this._dTotal,n=new Set(this._state.recipes.map(m=>m.origin?.ref).filter(Boolean)),d=p;if(this._dError)d=l`<div class="notice error">
        Wyszukiwanie nie powiodło się: ${this._dError}
        <button class="link-btn" @click=${()=>this._queueDiscover(0)}>Spróbuj ponownie</button>
      </div>`;else if(i)d=l`<div class="notice">
        Pobieram katalog przepisów — za pierwszym razem trwa to około minuty. Lista uzupełni się sama.
      </div>`;else if(r){let m=e.find(h=>h.error)?.error??"";d=l`<div class="notice error">
        Nie udało się pobrać katalogu: ${m}. Widać tylko Twoje przepisy.
        <button class="link-btn" @click=${()=>this._retryCatalog()}>Spróbuj ponownie</button>
      </div>`}return o.length?l`
      ${d}
      <div class="results-head">
        <span class="sub">${c} ${T(c,"danie","dania","da\u0144")}</span>
        ${this._dLoading?l`<span class="sub">Szukam…</span>`:this._renderTranslationState()}
      </div>
      <div class="dish-grid">${o.map(m=>this._renderDishCard(m,n.has(m.ref)))}</div>
      ${o.length<c?l`<button
            class="btn secondary block"
            ?disabled=${this._dLoading}
            @click=${()=>this._searchDiscover(!0)}
          >
            Pokaż więcej (${o.length} z ${c})
          </button>`:p}
    `:l`${d}
        <div class="empty">
          ${this._dLoading||this._dFacets===null?"Szukam\u2026":l`Nic nie pasuje.
                ${this._dActiveCount?l`<br /><button class="link-btn" @click=${()=>this._clearFilters()}>
                        Wyczyść filtry
                      </button>`:p}`}
        </div>`}_renderTranslationState(){let t=this._dStatus?.i18n;return t?t.running?l`<span class="sub">Tłumaczę tytuły na polski (AI): ${t.translated}/${t.total}</span>`:t.error?l`<span class="sub" title=${t.error}>${t.error}</span>`:p:p}_countriesLabel(t){if(!t.length)return"";let e=t.slice(0,2).map(i=>S(i)).join(", ");return t.length>2?`${e} +${t.length-2}`:e}_catalogThumb(t){return t.thumb?l`<img class="photo" src=${t.thumb} alt="" loading="lazy" referrerpolicy="no-referrer" />`:this._photo(t.photo||void 0,t.ref,"")}_renderDishCard(t,e){let i=[this._countriesLabel(t.countries),this._minutesLabel(t)].filter(Boolean).join(" \xB7 ");return l`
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
            ${e?"\u2713 w Twoich":Zt[t.source]}
          </span>
        </div>
        <div class="dish-body">
          <div class="dish-title">${t.title}</div>
          ${t.title_en?l`<div class="sub dish-en">${t.title_en}</div>`:p}
          ${i?l`<div class="sub dish-meta">${i}</div>`:p}
          ${t.tags.length?l`<div class="tags">${t.tags.slice(0,2).map(r=>this._tagPill(r))}</div>`:p}
        </div>
        ${t.has_recipe?l`<button
              class="dish-plan"
              aria-label=${`Dodaj \u201E${t.title}\u201D do planu`}
              @click=${r=>{r.stopPropagation(),this._placeDish(t)}}
            >
              ${_(N,15,2.8)} Do planu
            </button>`:p}
      </div>
    `}_copyOf(t){return this._state.recipes.find(e=>e.origin?.ref===t)}_openDish(t){if(t.source==="mine"){let e=t.recipe_id?A(this._state,t.recipe_id):void 0;e&&this._openDetail(e);return}this._sheet={kind:"dish",item:t},this._dishError="",this._dish?.ref!==t.ref&&(this._dish=null,this._loadDish(t.ref))}async _loadDish(t){try{let e=await this._call("catalog_get",{ref:t});this._sheet?.kind==="dish"&&this._sheet.item.ref===t&&(this._dish=e)}catch(e){this._sheet?.kind==="dish"&&this._sheet.item.ref===t&&(this._dishError=x(e))}}_placeDish(t){let e=t.source==="mine"&&t.recipe_id?A(this._state,t.recipe_id):this._copyOf(t.ref);e?(this._detailServings=e.servings,this._sheet={kind:"place",recipeId:e.id}):this._sheet={kind:"placeCatalog",item:t}}async _saveDish(t){if(!this._adoptingRef){this._adoptingRef=t.ref;try{let e=await this._call("catalog_adopt",{ref:t.ref}),i=e.created?`Zapisano \u201E${t.title}\u201D w Twoich przepisach`:`\u201E${t.title}\u201D ju\u017C jest w Twoich przepisach`;this._showToast(e.warnings.length?`${i}. ${e.warnings[0]}`:i);let r=A(this._state,e.recipe_id);r&&this._openDetail(r)}catch(e){this._showToast(`Nie uda\u0142o si\u0119 zapisa\u0107: ${x(e)}`)}finally{this._adoptingRef=""}}}_newRecipeFromIdea(t){this._discardDraftPhotos(),this._draft={...rt(),title:t.title,country:t.countries[0]??""},this._resetImport(),this._sheet={kind:"add"}}_renderDishSheet(t){let e=this._dish?.ref===t.ref?this._dish:null,i=e?.image?t.source==="wikidata"?`${e.image}?width=900`:e.image:t.thumb,r;return this._dishError?r=l`<div class="empty">Nie udało się wczytać: ${this._dishError}</div>`:e?r=e.has_recipe?this._renderDishRecipe(t,e):this._renderDishIdea(t,e):r=l`<div class="empty">Wczytuję…</div>`,l`
      <div class="sheet tall" role="dialog" aria-label=${t.title}>
        <div class="gallery">
          ${i?l`<img class="photo" src=${i} alt=${t.title} referrerpolicy="no-referrer" />`:this._photo(void 0,t.ref,t.title)}
          <button class="round-btn close" aria-label="Zamknij" @click=${this._closeSheet}>
            ${_(w,18,2.6)}
          </button>
        </div>
        <div class="sheet-body">
          <div class="detail-title">${t.title}</div>
          ${t.title_en?l`<div class="sub">${t.title_en}</div>`:p}
          <div class="dish-origin">
            ${t.countries.map(o=>l`<span class="origin-chip">${S(o)}</span>`)}
            <span class=${b({badge:!0,inline:!0,[t.source]:!0})}>
              ${Zt[t.source]}
            </span>
          </div>
          ${t.tags.length?l`<div class="tags">${t.tags.map(o=>this._tagPill(o))}</div>`:p}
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
          `:p}
      ${e.steps?.length?l`
            <div class="field-label">Kroki</div>
            ${e.steps.map((n,d)=>l`<div class="step-row">
                <span class="step-num">${d+1}</span>
                <span class="step-text">${n}</span>
              </div>`)}
          `:p}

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
      ${e.description?l`<p class="dish-desc">${e.description}</p>`:p}
      <div class="notice">
        To pomysł na danie, bez przepisu. Znajdź przepis w sieci i wklej jego link w „Dodaj przepis” —
        składniki i kroki wczytają się same.${this._dStatus?.ai_entity?" Albo popro\u015B AI o przepis: otworzy si\u0119 w edytorze do sprawdzenia.":""}
      </div>
      <div class="dish-links">
        ${e.wiki_url?l`<a class="link-btn" href=${e.wiki_url} target="_blank" rel="noopener noreferrer"
              >Wikipedia ↗</a
            >`:p}
        <a class="link-btn" href=${i} target="_blank" rel="noopener noreferrer"
          >Szukaj przepisu w sieci ↗</a
        >
      </div>
      <div class="sheet-actions">
        <button
          class=${this._dStatus?.ai_entity?"btn secondary":"btn primary"}
          @click=${()=>this._newRecipeFromIdea(t)}
        >
          Dodaj przepis
        </button>
        ${this._dStatus?.ai_entity?l`<button
              class="btn primary"
              ?disabled=${!!this._writingRef}
              @click=${()=>this._writeIdeaRecipe(t)}
            >
              ${this._writingRef===t.ref?"AI pisze przepis\u2026":"\u2728 Napisz przepis (AI)"}
            </button>`:p}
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
                ${Mt.map(i=>this._renderSlot(t,i))}
              </div>
            </div>
          `)}
      </div>
    `}_renderSlot(t,e){let i=Ft(this._state,t,e),r=i?A(this._state,i.recipe_id):void 0;return l`
      <div class="slot">
        <span class="slot-name">${yt[e]??e}</span>
        ${i?l`<div
              class="slot-chip"
              role="button"
              tabindex="0"
              @click=${()=>r&&this._openDetail(r)}
            >
              <span
                class="slot-thumb"
                style=${I({background:P(i.recipe_id)})}
              ></span>
              <span class="slot-title">${r?r.title:"(usuni\u0119ty przepis)"}</span>
              <span class="slot-servings">${i.servings}×</span>
              <button
                class="icon-btn"
                title="Usuń z planu"
                aria-label="Usuń z planu"
                @click=${o=>{o.stopPropagation(),this._call("remove_plan",{entry_id:i.id}),this._showToast(`Usuni\u0119to ${r?`\u201E${r.title}\u201D`:"posi\u0142ek"} (${(yt[e]??e).toLowerCase()})`)}}
              >
                ${_(Qt,15,2.4)}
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

      ${e.map(r=>{let o=this._items.filter(c=>c.category===r);return l`
          <div class="group-head">
            <span class="dot" style=${I({background:P(r)})}></span>
            <span class="group-name">${r||"Bez kategorii"}</span>
            <span class="group-count">${o.length}</span>
          </div>
          ${o.map(c=>this._renderShoppingRow(c,t.has(c.key)))}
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
          ${e?_(zi,13,2.6):p}
        </span>
        <div class="item-main">
          <div class=${b({"item-name":!0,struck:e})}>${t.name}</div>
          <div class="item-for">do: ${t.sources.join(", ")}</div>
        </div>
        <div class="item-qty">${Ee(t)}</div>
      </div>
    `}_toggleChecked(t){this._checked=this._checked.includes(t)?this._checked.filter(e=>e!==t):[...this._checked,t]}_renderExportBar(){let t=this._activeChecked,e=this._items.length-t.length;return l`
      <div class="export-bar">
        <div class="export-text">
          <div class="export-count">
            Eksportuj pozycje: ${e}
          </div>
          <div class="sub">do Zakupów · „${Vt}”</div>
        </div>
        <button
          class="btn primary"
          ?disabled=${!e||this._exporting}
          @click=${this._export}
        >
          ${this._exporting?"Eksportowanie\u2026":"Eksportuj"}
        </button>
      </div>
    `}_renderSheet(){switch(this._sheet?.kind){case"detail":return this._renderDetailSheet();case"pick":return this._renderPickerSheet(this._sheet.date,this._sheet.slot);case"place":return this._renderPlaceSheet();case"placeCatalog":return this._renderPlaceCatalogSheet(this._sheet.item);case"dish":return this._renderDishSheet(this._sheet.item);case"add":return this._renderAddSheet();case"cook":return this._renderCookMode();case"settings":return this._renderSettingsSheet();default:return p}}_grabber(){return l`<div class="grabber"></div>`}_openSettings(){this._newTag="",this._editingTag=null,this._sheet={kind:"settings"}}async _tagOp(t,e){try{return await t,e&&this._showToast(e),!0}catch(i){return this._showToast(x(i)||"Nie uda\u0142o si\u0119"),!1}}_renderSettingsSheet(){let t=this._state.tags;return l`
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
            ${_(w,20,2.4)}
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
            ${q.map(i=>l`<button
                class=${b({swatch:!0,on:e.toLowerCase()===i.toLowerCase()})}
                style=${I({background:i})}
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
        <span class="tag" style=${I({background:e,color:Bt})}>
          ${t.name}
        </span>
        <span class="sub tag-usage">
          ${t.usage?`${t.usage} ${T(t.usage,"przepis","przepisy","przepis\xF3w")}`:"nieu\u017Cywany"}
        </span>
        <button
          class="icon-btn"
          title="Zmień nazwę lub kolor"
          aria-label=${`Edytuj ${t.name}`}
          @click=${()=>this._editingTag={name:t.name,draft:t.name}}
        >
          ${_(Ei,17,2)}
        </button>
        <button
          class="icon-btn"
          title=${t.usage?"W u\u017Cyciu \u2014 najpierw usu\u0144 go z przepis\xF3w":"Usu\u0144 tag"}
          aria-label=${`Usu\u0144 ${t.name}`}
          ?disabled=${!!t.usage}
          @click=${()=>this._deleteTag(t.name)}
        >
          ${_(Pe,17,2)}
        </button>
      </div>
    `}async _commitRename(t){let e=this._editingTag?.draft.trim()??"";if(!e||e===t){this._editingTag=null;return}await this._tagOp(this._call("update_tag",{name:t,new_name:e}))&&(this._editingTag=null)}async _setTagColor(t,e){await this._tagOp(this._call("update_tag",{name:t,color:e}))}async _deleteTag(t){await this._tagOp(this._call("delete_tag",{name:t}),`Deleted \u201C${t}\u201D`)}_renderDetailSheet(){let t=this._detailRecipe;if(!t)return p;let e=this._detailServings??t.servings,i=t.servings>0?e/t.servings:1,r=t.photos,o=Math.min(this._galleryIndex,Math.max(0,r.length-1)),c=Re(t);return l`
      <div class="sheet tall" role="dialog" aria-label=${t.title}>
        <div class="gallery">
          ${this._photo(r[o],t.id,t.title)}
          <button class="round-btn close" aria-label="Zamknij" @click=${this._closeSheet}>
            ${_(w,18,2.6)}
          </button>
          ${o>0?l`<button
                class="round-btn nav prev"
                aria-label="Poprzednie zdjęcie"
                @click=${()=>this._galleryIndex=o-1}
              >
                ${_(Ci,18,2.6)}
              </button>`:p}
          ${o<r.length-1?l`<button
                class="round-btn nav next"
                aria-label="Następne zdjęcie"
                @click=${()=>this._galleryIndex=o+1}
              >
                ${_(Ai,18,2.6)}
              </button>`:p}
          ${r.length>1?l`<div class="dots">
                ${r.map((n,d)=>l`<span
                    class=${b({dot:!0,on:d===o})}
                    @click=${()=>this._galleryIndex=d}
                  ></span>`)}
              </div>`:p}
        </div>

        <div class="sheet-body">
          <div class="field-head">
            <div class="field-label">Zdjęcia</div>
            <span class="sub">${r.length} ${T(r.length,"zdj\u0119cie","zdj\u0119cia","zdj\u0119\u0107")}</span>
          </div>
          <div class="thumbs">
            ${r.map((n,d)=>l`
                <div class="thumb-wrap">
                  <button
                    class=${b({thumb:!0,on:d===o})}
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
                    ${_(w,11,3)}
                  </button>
                </div>
              `)}
            <button class="thumb-add" ?disabled=${this._busy} @click=${()=>this._addPhotos(t)}>
              ${_(N,20,2.4)}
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
              ${_(Pe,20,2)}
            </button>
          </div>
          <div class="tags">${t.tags.map(n=>this._tagPill(n))}</div>
          <div class="country-row">
            <span class="field-label">Kraj</span>
            ${this._countrySelect(t.country??"",n=>void this._call("update_recipe",{recipe_id:t.id,country:n}),"Kraj pochodzenia przepisu")}
          </div>
          ${t.origin?.url?t.origin.ref?.startsWith("wd:")?l`<div class="sub">
                  Przepis napisany przez AI dla dania z
                  <a href=${t.origin.url} target="_blank" rel="noopener noreferrer">Wikipedii</a>.
                </div>`:l`<div class="sub">
                  Skopiowano z katalogu
                  <a href=${t.origin.url} target="_blank" rel="noopener noreferrer">TheMealDB</a>.
                </div>`:p}
          ${t.description?l`<p class="sub">${t.description}</p>`:p}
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
              ${_(Qt,18,2.4)}
            </button>
            <div class="step-value">${e} ${T(e,"porcja","porcje","porcji")}</div>
            <button
              class="step-btn"
              aria-label="Więcej porcji"
              @click=${()=>this._detailServings=e+1}
            >
              ${_(N,18,2.4)}
            </button>
          </div>

          ${t.ingredients.length?l`
                <div class="field-label">Składniki</div>
                ${t.ingredients.map(n=>l`
                    <div class="ing-row">
                      <span class="dot" style=${I({background:P(n.category)})}></span>
                      <span class="ing-name">
                        ${n.name}${n.optional?l`<span class="sub"> · opcjonalnie</span>`:p}
                      </span>
                      <span class="ing-qty">${Ae(n,i)}</span>
                    </div>
                  `)}
              `:p}

          ${t.steps.length?l`
                <div class="field-label">Kroki</div>
                ${t.steps.map((n,d)=>l`
                    <div class="step-row">
                      <span class="step-num">${d+1}</span>
                      <span class="step-text">${n}</span>
                    </div>
                  `)}
              `:p}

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
              `:p}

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
    `}async _addPhotos(t){if(!this.hass)return;let e=await this._pickFiles(!0);if(e.length){this._busy=!0;try{let i=[];for(let r of e)i.push(await Pt(this.hass,r));await this._call("update_recipe",{recipe_id:t.id,photos:[...t.photos,...i]}),this._galleryIndex=t.photos.length+i.length-1,this._showToast(`Dodano zdj\u0119cia: ${i.length}`)}catch(i){this._showToast(`Wysy\u0142anie nie powiod\u0142o si\u0119: ${x(i)}`)}finally{this._busy=!1}}}async _removePhoto(t,e){this._busy=!0;try{await this._call("update_recipe",{recipe_id:t.id,photos:t.photos.filter(i=>i!==e)}),this._galleryIndex=Math.max(0,Math.min(this._galleryIndex,t.photos.length-2))}finally{this._busy=!1}}async _deleteRecipe(t){let e=this._state.plan.filter(r=>r.recipe_id===t.id).length,i=e?`\u201E${t.title}\u201D jest w planie na ten tydzie\u0144 (posi\u0142ki: ${e}). Usun\u0105\u0107 mimo to?`:`Usun\u0105\u0107 \u201E${t.title}\u201D?`;confirm(i)&&(await this._call("delete_recipe",{recipe_id:t.id}),this._closeSheet(),this._showToast(`Usuni\u0119to \u201E${t.title}\u201D`))}_renderPickerSheet(t,e){let i=this._filtered(this._pickerQuery,this._pickerTag),r=this._week.indexOf(t),o=`${ft(t,r)} \xB7 ${yt[e]??e}`;return l`
      <div class="sheet" role="dialog" aria-label=${`Dodaj: ${o}`}>
        ${this._grabber()}
        <div class="sheet-title">Dodaj: ${o}</div>
        <div class="sub">Wybierz przepis do tego posiłku.</div>

        <div class="search inset">
          ${Yt}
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
                ${_(w,14,2.4)}
              </button>`:p}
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
    `}_renderPickerCatalog(t,e){let i=this._pickerCatalog,r=this._pickerQuery.trim(),o;return this._catalogDownloading&&!i.length?o=l`<div class="empty">
        Pobieram katalog przepisów — za pierwszym razem trwa to około minuty…
      </div>`:this._pickerCatalogLoading&&!i.length?o=l`<div class="empty">Szukam w katalogu…</div>`:i.length?o=i.map(c=>this._renderCatalogPickRow(t,e,c)):o=l`<div class="empty">Nic w katalogu.</div>`,l`
      <div class="field-head pick-section">
        <div class="field-label">Z katalogu</div>
        <span class="sub">
          ${r?`${this._pickerCatalogTotal} ${T(this._pickerCatalogTotal,"przepis","przepisy","przepis\xF3w")}`:"losowe propozycje na dzi\u015B"}
        </span>
      </div>
      <div class="sub pick-hint">
        Wybrany przepis skopiuje się do Twoich przepisów, a potem trafi do planu.
      </div>
      ${o}
    `}_renderCatalogPickRow(t,e,i){let r=this._adoptingRef===i.ref,o=[S(i.countries[0]),"TheMealDB"].filter(Boolean).join(" \xB7 ");return l`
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
          <div class="sub">${o}</div>
          <div class="tags">${i.tags.slice(0,3).map(c=>this._tagPill(c))}</div>
        </div>
        ${r?l`<span class="sub">Kopiuję…</span>`:p}
      </div>
    `}_queuePickerSearch(){clearTimeout(this._pickerTimer),this._pickerTimer=window.setTimeout(()=>void this._searchPickerCatalog(),250)}async _searchPickerCatalog(){if(this._sheet?.kind!=="pick")return;let t=++this._pickerSeq,e=this._pickerQuery.trim();this._pickerCatalogLoading=!0;try{let i=await this._call("catalog_search",{query:e,sources:["mealdb"],tags:this._pickerTag?[this._pickerTag]:[],sort:e?"default":"random",seed:Math.floor(Date.now()/864e5),limit:12});if(!i||t!==this._pickerSeq)return;let r=new Set(this._state.recipes.map(c=>c.origin?.ref).filter(Boolean));this._pickerCatalog=i.items.filter(c=>!r.has(c.ref)),this._pickerCatalogTotal=i.total;let o=i.status.sources.mealdb;this._catalogDownloading=o.refreshing&&o.count===0,this._catalogDownloading&&(clearTimeout(this._pickerTimer),this._pickerTimer=window.setTimeout(()=>void this._searchPickerCatalog(),5e3))}catch{t===this._pickerSeq&&(this._pickerCatalog=[])}finally{t===this._pickerSeq&&(this._pickerCatalogLoading=!1)}}async _planCatalog(t,e,i){if(!this._adoptingRef){this._adoptingRef=i.ref;try{let r=await this._call("catalog_adopt",{ref:i.ref}),o=A(this._state,r.recipe_id);await this._call("set_plan",{date:t,slot:e,recipe_id:r.recipe_id,servings:o?.servings??4}),this._sheet=null;let c=r.created?`Skopiowano \u201E${i.title}\u201D do przepis\xF3w i dodano do planu`:`Dodano \u201E${i.title}\u201D do planu`;this._showToast(r.warnings.length?`${c}. ${r.warnings[0]}`:c)}catch(r){this._showToast(`Nie uda\u0142o si\u0119 doda\u0107: ${x(r)}`)}finally{this._adoptingRef=""}}}_renderPlaceSheet(){let t=this._detailRecipe;if(!t)return p;let e=this._detailServings??t.servings;return l`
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
              ${Mt.map(o=>{let c=Ft(this._state,i,o);return l`<button
                  class=${b({"place-slot":!0,taken:!!c})}
                  title=${c?"Zast\u0105pi to, co jest tu zaplanowane":""}
                  ?disabled=${e}
                  @click=${()=>t(i,o)}
                >
                  ${yt[o]??o}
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

        ${this._importSource==="ai_idea"?l`<div class="sub">Przepis napisało AI na podstawie nazwy dania z katalogu.</div>`:this._importSource?l`<div class="sub">
                Odczytano ze strony: ${xi[this._importSource]??this._importSource}${this._importUsedAi&&this._importSource!=="ai"?", poprawione przez AI":""}. Sprawdź przed zapisaniem.
              </div>`:p}
        ${this._importWarnings.length?l`<ul class="warnings">
              ${this._importWarnings.map(e=>l`<li>${e}</li>`)}
            </ul>`:p}
      </div>
    `}_renderAddSheet(){let t=this._draft,e=!!t.title.trim()&&!this._busy,i=t.photos.length+t.importedPhotos.length,r=this._state.tags.map(n=>n.name),o=new Set(r.map(n=>n.toLowerCase())),c=[...r,...t.tags.filter(n=>!o.has(n.toLowerCase()))];return l`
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
            <span class="sub">${i} ${T(i,"zdj\u0119cie","zdj\u0119cia","zdj\u0119\u0107")}</span>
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
                    ${_(w,11,3)}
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
                    ${_(w,11,3)}
                  </button>
                </div>
              `)}
            <button class="thumb-add" @click=${this._addDraftPhotos}>
              ${_(N,20,2.4)}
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
              ${_(Qt,18,2.4)}
            </button>
            <div class="step-value">${t.servings}</div>
            <button
              class="step-btn"
              aria-label="Więcej porcji"
              @click=${()=>this._patchDraft({servings:t.servings+1})}
            >
              ${_(N,18,2.4)}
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
                  @input=${m=>this._patchIngredient(d,{name:m.target.value})}
                />
                <input
                  class="input small"
                  placeholder="Ilość"
                  aria-label="Ilość"
                  .value=${n.quantity}
                  @input=${m=>this._patchIngredient(d,{quantity:m.target.value})}
                />
                <input
                  class="input small"
                  placeholder="Jedn."
                  aria-label="Jednostka"
                  .value=${n.unit}
                  @input=${m=>this._patchIngredient(d,{unit:m.target.value})}
                />
                <input
                  class="input small"
                  placeholder="Kategoria"
                  aria-label="Kategoria"
                  .value=${n.category}
                  @input=${m=>this._patchIngredient(d,{category:m.target.value})}
                />
                <button
                  class="icon-btn"
                  aria-label="Usuń składnik"
                  @click=${()=>this._removeIngredient(d)}
                >
                  ${_(w,16,2.4)}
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
    `}_patchDraft(t){this._draft={...this._draft,...t}}_patchIngredient(t,e){this._patchDraft({ingredients:this._draft.ingredients.map((i,r)=>r===t?{...i,...e}:i)})}_removeIngredient(t){let e=this._draft.ingredients.filter((i,r)=>r!==t);this._patchDraft({ingredients:e.length?e:[xt()]})}_removeDraftPhoto(t){URL.revokeObjectURL(this._draft.photos[t].url),this._patchDraft({photos:this._draft.photos.filter((e,i)=>i!==t)})}_removeImportedPhoto(t){this._patchDraft({importedPhotos:this._draft.importedPhotos.filter((e,i)=>i!==t)})}_resetImport(){this._importUrl="",this._importing=!1,this._importSource="",this._importUsedAi=!1,this._importWarnings=[]}async _applyImport({draft:t,source:e,used_ai:i,warnings:r}){let o=t.ingredients.map(c=>({name:c.name,quantity:c.quantity===""?"":String(c.quantity),unit:c.unit,category:c.category}));this._discardDraftPhotos(),this._draft={title:t.title,tags:t.tags,servings:t.servings||2,photos:[],ingredients:o.length?o:[xt()],stepsText:t.steps.join(`
`),description:t.description,prepMinutes:t.prep_minutes,cookMinutes:t.cook_minutes,nutrition:t.nutrition,sourceUrl:t.source_url,country:t.country||this._draft.country,importedPhotos:t.photos,origin:t.origin??{}},this._importSource=e,this._importUsedAi=i,this._importWarnings=r,await this._signImported(t.photos),this._showToast(t.origin?.ref?`AI napisa\u0142o przepis \u201E${t.title}\u201D`:`Zaimportowano \u201E${t.title}\u201D`)}async _signImported(t){if(!(!this.hass||!t.length))try{this._signed={...this._signed,...await Ot(this.hass,t)}}catch{}}async _startCooking(t){this._cookStep=0,this._sheet={kind:"cook",recipeId:t.id},await this._requestWakeLock()}async _requestWakeLock(){let t=navigator.wakeLock;if(t)try{this._wakeLock=await t.request("screen"),this._screenAwake=!0}catch{this._screenAwake=!1}}async _releaseWakeLock(){this._screenAwake=!1;let t=this._wakeLock;this._wakeLock=null,t&&await t.release().catch(()=>{})}_renderCookMode(){if(this._sheet?.kind!=="cook")return p;let t=A(this._state,this._sheet.recipeId);if(!t||!t.steps.length)return p;let e=Math.min(this._cookStep,t.steps.length-1),i=e===t.steps.length-1;return l`
      <div class="cook" role="dialog" aria-label=${`Gotowanie: ${t.title}`}>
        <div class="cook-head">
          <button class="icon-btn" aria-label="Zakończ gotowanie" @click=${this._closeSheet}>
            ${_(w,20,2.4)}
          </button>
          <div class="cook-title">${t.title}</div>
          ${this._screenAwake?l`<span class="awake">Ekran nie zgaśnie</span>`:p}
        </div>

        <div class="cook-progress">
          ${t.steps.map((r,o)=>l`<span class=${b({"cook-dot":!0,on:o<=e})}></span>`)}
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
    `}};v.styles=[gt,E`
      :host {
        display: flex;
        flex-direction: column;
        position: relative;
        /* HA wraps custom panels in <ha-panel-custom>, which has no height of
           its own, so 100% would collapse to the content height. */
        height: 100vh;
        height: 100dvh;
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
      .ask {
        background: color-mix(in srgb, var(--primary-color) 7%, var(--card-background-color));
        border: 1px solid color-mix(in srgb, var(--primary-color) 30%, var(--divider-color));
        border-radius: 16px;
        padding: 12px 14px;
        margin-bottom: 14px;
      }
      .ask-label {
        display: block;
        font-weight: 700;
        margin-bottom: 8px;
      }
      .ask-row {
        display: flex;
        gap: 8px;
      }
      .ask-row .input {
        flex: 1 1 auto;
        min-width: 0;
      }
      .ask-row .btn {
        padding: 10px 18px;
        flex: 0 0 auto;
      }
      .ask-foot {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px 16px;
        margin-top: 8px;
      }
      .ask-foot .full-only {
        margin-left: 0;
      }
      .suggestions {
        margin-top: 10px;
      }
      .suggest-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .suggest-row {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 0;
        border-top: 1px solid var(--divider-color);
        cursor: pointer;
      }
      .suggest-reason {
        font-size: 0.85rem;
        margin-top: 3px;
        line-height: 1.4;
      }
      .dish-plan.inline {
        margin: 0;
        flex: 0 0 auto;
      }
      .empty.small {
        padding: 18px 12px;
      }
      @media (max-width: 480px) {
        .ask-row {
          flex-direction: column;
        }
        .suggest-row {
          flex-wrap: wrap;
        }
        .suggest-row .pick-main {
          flex: 1 1 calc(100% - 60px);
          min-width: 0;
        }
        .dish-plan.inline {
          margin-left: 56px;
        }
      }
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
    `],u([C({attribute:!1})],v.prototype,"narrow",2),u([g()],v.prototype,"_state",2),u([g()],v.prototype,"_tab",2),u([g()],v.prototype,"_sheet",2),u([g()],v.prototype,"_toast",2),u([g()],v.prototype,"_query",2),u([g()],v.prototype,"_tagFilter",2),u([g()],v.prototype,"_pickerQuery",2),u([g()],v.prototype,"_pickerTag",2),u([g()],v.prototype,"_pickerCatalog",2),u([g()],v.prototype,"_pickerCatalogTotal",2),u([g()],v.prototype,"_pickerCatalogLoading",2),u([g()],v.prototype,"_catalogDownloading",2),u([g()],v.prototype,"_adoptingRef",2),u([g()],v.prototype,"_dQuery",2),u([g()],v.prototype,"_dFilters",2),u([g()],v.prototype,"_dItems",2),u([g()],v.prototype,"_dTotal",2),u([g()],v.prototype,"_dFacets",2),u([g()],v.prototype,"_dStatus",2),u([g()],v.prototype,"_dLoading",2),u([g()],v.prototype,"_dError",2),u([g()],v.prototype,"_dFiltersOpen",2),u([g()],v.prototype,"_dMapOpen",2),u([g()],v.prototype,"_dFullOnly",2),u([g()],v.prototype,"_dFocus",2),u([g()],v.prototype,"_dRolled",2),u([g()],v.prototype,"_dRolling",2),u([g()],v.prototype,"_dAllCountries",2),u([g()],v.prototype,"_askText",2),u([g()],v.prototype,"_askIdeas",2),u([g()],v.prototype,"_asking",2),u([g()],v.prototype,"_askResult",2),u([g()],v.prototype,"_writingRef",2),u([g()],v.prototype,"_dAllTags",2),u([g()],v.prototype,"_dIncludeDraft",2),u([g()],v.prototype,"_dExcludeDraft",2),u([g()],v.prototype,"_dish",2),u([g()],v.prototype,"_dishError",2),u([g()],v.prototype,"_detailServings",2),u([g()],v.prototype,"_galleryIndex",2),u([g()],v.prototype,"_busy",2),u([g()],v.prototype,"_draft",2),u([g()],v.prototype,"_importUrl",2),u([g()],v.prototype,"_importing",2),u([g()],v.prototype,"_importSource",2),u([g()],v.prototype,"_importUsedAi",2),u([g()],v.prototype,"_importWarnings",2),u([g()],v.prototype,"_cookStep",2),u([g()],v.prototype,"_screenAwake",2),u([g()],v.prototype,"_newTag",2),u([g()],v.prototype,"_editingTag",2),u([g()],v.prototype,"_items",2),u([g()],v.prototype,"_checked",2),u([g()],v.prototype,"_exporting",2),u([g()],v.prototype,"_signed",2);var F=class extends O{constructor(){super(...arguments);this._state=vt}setConfig(t){this._config=t}getCardSize(){return 4}static getStubConfig(){return{type:"custom:meal-planner-card"}}connectedCallback(){super.connectedCallback(),this._maybeSubscribe()}disconnectedCallback(){super.disconnectedCallback(),this._unsub?.then(t=>t()),this._unsub=void 0}willUpdate(t){t.has("hass")&&this._maybeSubscribe()}_maybeSubscribe(){!this.hass||this._unsub||(this._unsub=mt(this.hass,t=>this._state=t))}render(){if(!this._config||!this.hass)return p;let t=_t();return l`
      <ha-card>
        <div class="header">${this._config.title??"Posi\u0142ki w tym tygodniu"}</div>
        <div class="card-content">
          ${t.map(e=>{let i=this._state.plan.filter(r=>r.date===e).sort((r,o)=>r.slot.localeCompare(o.slot));return l`
              <div class="day">
                <span class="d">${ze(e)}</span>
                <span class="meals">
                  ${i.length===0?l`<span class="muted">—</span>`:i.map(r=>{let o=A(this._state,r.recipe_id);return l`<span class="meal">${o?o.title:"?"}</span>`})}
                </span>
              </div>
            `})}
        </div>
      </ha-card>
    `}};F.styles=[gt,E`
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
    `],u([g()],F.prototype,"_config",2),u([g()],F.prototype,"_state",2);customElements.get(Dt)||customElements.define(Dt,v);customElements.get(it)||customElements.define(it,F);window.customCards=window.customCards||[];window.customCards.some(a=>a.type===it)||window.customCards.push({type:it,name:$e,description:we,preview:!0});
