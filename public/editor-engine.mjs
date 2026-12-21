import {EditorState,Prec} from '@codemirror/state';
import {EditorView,keymap,lineNumbers,highlightActiveLine,highlightActiveLineGutter,drawSelection,highlightSpecialChars,rectangularSelection} from '@codemirror/view';
import {defaultKeymap,history,historyKeymap,indentWithTab} from '@codemirror/commands';
import {indentOnInput,bracketMatching,foldGutter,foldKeymap,syntaxHighlighting,HighlightStyle,indentUnit,syntaxTree} from '@codemirror/language';
import {searchKeymap,highlightSelectionMatches,search} from '@codemirror/search';
import {closeBrackets,closeBracketsKeymap} from '@codemirror/autocomplete';
import {python} from '@codemirror/lang-python';
import {linter} from '@codemirror/lint';
import {tags} from '@lezer/highlight';
const colors=HighlightStyle.define([{tag:tags.keyword,color:'var(--syntax-keyword)' },{tag:[tags.string,tags.special(tags.string)],color:'var(--syntax-string)' },{tag:[tags.number,tags.bool],color:'var(--syntax-number)' },{tag:tags.comment,color:'var(--syntax-comment)' ,fontStyle:'italic'},{tag:tags.function(tags.variableName),color:'var(--syntax-function)' }]);
export function mountEditor(parent,{value,onChange,run,check,label='Python code',language='python',nonce=''}){
 const status=document.createElement('div');status.className='editor-status';parent.after(status);
 const extension=language==='python'?[python(),linter(view=>{const errors=[];syntaxTree(view.state).iterate({enter:n=>{if(n.type.isError)errors.push({from:n.from,to:Math.max(n.from,n.to),severity:'warning',message:'Incomplete or unexpected Python syntax. Run for the authoritative Python error.'});}});return errors.slice(0,20);},{delay:700})]:[];
 const view=new EditorView({parent,state:EditorState.create({doc:value,extensions:[lineNumbers(),highlightActiveLineGutter(),drawSelection(),highlightSpecialChars(),history(),foldGutter(),indentOnInput(),bracketMatching(),closeBrackets(),rectangularSelection(),highlightActiveLine(),highlightSelectionMatches(),search({top:true}),indentUnit.of('    '),syntaxHighlighting(colors),...extension,EditorView.cspNonce.of(nonce),EditorView.contentAttributes.of({'aria-label':label,spellcheck:'false'}),Prec.highest(keymap.of([{key:'Mod-Shift-Enter',run:()=>{check?.();return true;}},{key:'Mod-Enter',run:()=>{run?.();return true;}}])),keymap.of([...closeBracketsKeymap,...defaultKeymap,...searchKeymap,...historyKeymap,...foldKeymap,indentWithTab]),EditorView.updateListener.of(update=>{if(update.docChanged)onChange(update.state.doc.toString());const pos=update.state.selection.main.head,line=update.state.doc.lineAt(pos);status.textContent=`Line ${line.number}, column ${pos-line.from+1} · ${language} · Ctrl/Cmd+F find/replace · Esc then Tab exits`;})]})});
 status.textContent='Python · Tab indents · Esc then Tab exits · Ctrl/Cmd+F find/replace';
 return {getValue:()=>view.state.doc.toString(),setValue(value){if(value!==view.state.doc.toString())view.dispatch({changes:{from:0,to:view.state.doc.length,insert:value}});},focus:()=>view.focus(),destroy(){view.destroy();status.remove();}};
}
