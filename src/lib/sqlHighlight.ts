/**
 * Minimal dependency-free SQL tokenizer for read-only code display.
 * (The editable surface uses Monaco; this is just for rendered snippets.)
 * Returns an ordered list of {text, type} tokens the CodeBlock maps to spans.
 */
export type TokenType =
  | 'keyword' | 'function' | 'string' | 'number'
  | 'comment' | 'operator' | 'punctuation' | 'identifier' | 'plain';

export interface Token { text: string; type: TokenType; }

const KEYWORDS = new Set([
  'select','from','where','group','by','having','order','limit','offset','as',
  'join','inner','left','right','full','outer','cross','on','using','union',
  'all','distinct','insert','into','values','update','set','delete','create',
  'table','temporary','temp','view','index','drop','alter','add','column',
  'primary','key','foreign','references','constraint','unique','not','null',
  'default','and','or','in','between','like','is','exists','case','when','then',
  'else','end','with','recursive','over','partition','rows','range','between',
  'preceding','following','current','row','unbounded','asc','desc','into',
  'begin','declare','procedure','function','returns','return','if','while','do',
  'trigger','before','after','each','for','event','call','desc','use','database',
]);

const FUNCTIONS = new Set([
  'count','sum','avg','min','max','round','abs','ceil','floor','coalesce','ifnull',
  'nullif','cast','convert','concat','concat_ws','substr','substring','trim',
  'ltrim','rtrim','upper','lower','length','char_length','replace','left','right',
  'lpad','rpad','instr','locate','now','curdate','curtime','date','year','month',
  'day','hour','minute','second','date_format','str_to_date','datediff','date_add',
  'date_sub','row_number','rank','dense_rank','ntile','lag','lead','first_value',
  'last_value','nth_value','group_concat',
]);

const TOKEN_RE =
  /(--[^\n]*|\/\*[\s\S]*?\*\/)|('(?:[^'\\]|\\.|'')*'|"(?:[^"\\]|\\.)*")|(\b\d+\.?\d*\b)|([A-Za-z_][A-Za-z0-9_]*)|([=<>!+\-*/%|]+)|([(),;.])|(\s+)/g;

export function tokenizeSql(code: string): Token[] {
  const out: Token[] = [];
  let m: RegExpExecArray | null;
  TOKEN_RE.lastIndex = 0;
  let last = 0;
  while ((m = TOKEN_RE.exec(code))) {
    if (m.index > last) out.push({ text: code.slice(last, m.index), type: 'plain' });
    const [full, comment, str, num, word, op, punct, ws] = m;
    if (comment) out.push({ text: full, type: 'comment' });
    else if (str) out.push({ text: full, type: 'string' });
    else if (num) out.push({ text: full, type: 'number' });
    else if (word) {
      const lw = word.toLowerCase();
      out.push({
        text: word,
        type: KEYWORDS.has(lw) ? 'keyword' : FUNCTIONS.has(lw) ? 'function' : 'identifier',
      });
    } else if (op) out.push({ text: full, type: 'operator' });
    else if (punct) out.push({ text: full, type: 'punctuation' });
    else if (ws) out.push({ text: full, type: 'plain' });
    last = m.index + full.length;
  }
  if (last < code.length) out.push({ text: code.slice(last), type: 'plain' });
  return out;
}
