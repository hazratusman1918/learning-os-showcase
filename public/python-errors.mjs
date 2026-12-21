/** Deterministic guidance, never an inferred grade or a replacement traceback. */
export function explainPythonError(raw){
 const text=String(raw),name=text.match(/NameError: name ['"]([^'"]+)['"]/)?.[1],key=text.match(/KeyError:\s*(['"].*?['"])/)?.[1];
 if(/could not be broadcast|shapes .*not aligned|matmul.*mismatch/i.test(text))return {title:'Array shapes do not match this operation',text:'Check each input shape and the axes used by this operation. Broadcasting compares dimensions from the right; matrix multiplication requires matching inner dimensions.'};
 if(/truth value of a (?:Series|DataFrame) is ambiguous/i.test(text))return {title:'A table condition contains more than one truth value',text:'Combine elementwise conditions with & or | and parenthesize each comparison. Use an explicit reduction only when you intend one overall answer.'};
 if(/Unalignable boolean Series|Boolean index has wrong length/i.test(text))return {title:'The mask does not match the data',text:'Check the mask length and index labels against the object you are selecting. A mask built from another table may not align.'};
 if(/IndentationError|TabError/.test(text))return {title:'Python cannot follow the indentation',text:'Use consistent spaces and align statements that belong to the same block. Check the line indicated in the traceback and the block just before it.'};
 if(/SyntaxError/.test(text))return {title:'Python could not read this statement',text:'Check punctuation, brackets, colons and the line immediately before the indicated location. Fix the first syntax issue before running again.'};
 if(/NameError/.test(text))return {title:'A name is not defined',text:name?`Python could not find “${name}”. Check its spelling, capitalization, imports and whether it was assigned before this line.`:'Check spelling, imports and assignment order. Each checked run starts with a clean Python environment.'};
 if(/KeyError/.test(text))return {title:'A requested key or column is missing',text:`${key?'Python requested '+key+'. ':''}Compare it with the actual keys or column names, including capitalization and whitespace. Do not assume a renamed column still has its old name.`};
 if(/IndexError/.test(text))return {title:'An index is outside the available positions',text:'Check the length or shape before indexing. Positions start at zero; the last positive index is one less than the length.'};
 if(/TypeError/.test(text))return {title:'This operation received an incompatible type',text:'Inspect the types of the values used on the failing line. Check the function arguments and whether conversion or a different operation is intended.'};
 if(/ValueError/.test(text))return {title:'The value or shape is not accepted here',text:'Read the specific value constraint in the traceback. Check dimensions, lengths, missing values and the input range required by the operation.'};
 if(/AssertionError/.test(text))return {title:'An exercise requirement did not hold',text:'Compare the assertion message with the task contract and explained checks. Inspect return values, shape, types and whether your code unexpectedly changed an input. A blank assertion does not identify the exact mismatch.'};
 if(/stopped after 20 seconds/.test(text))return {title:'The run exceeded the time limit',text:'Check loop termination and input size. The worker was stopped; reduce the example and rerun to isolate the cause.'};
 return null;
}
export function showPythonGuidance(output,raw,ok){
 if(!output?.isConnected)return;const id=output.id+'-guidance';output.parentElement.querySelector('#'+id)?.remove();if(ok)return;const guidance=explainPythonError(raw);if(!guidance)return;
 const panel=document.createElement('div');panel.id=id;panel.className='python-guidance';panel.setAttribute('role','status');const title=document.createElement('h4'),text=document.createElement('p');title.textContent=guidance.title;text.textContent=guidance.text;panel.append(title,text);output.before(panel);
}
