export type AutomatonViewType = 'nfa' | 'dfa' | 'minDfa' | 'directDfa';

export interface NotebookCellData {
  id: string;
  title?: string;
  regex: string;
  inputString: string;
  selectedTab: AutomatonViewType;
}

export interface Notebook {
  id: string;
  title: string;
  updatedAt: number;
  cells: NotebookCellData[];
}
