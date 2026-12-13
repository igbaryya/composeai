/**
 * SuggestionPlugin — Tab takes the host's `suggestion` (the message the user
 * will most likely send next) into an empty editor.
 *
 * The suggestion itself is drawn in the placeholder's place (see
 * `ComposerProps.suggestion`), so this plugin owns only the key:
 *   - **Tab**, with no modifier, on an empty editor while a suggestion is set
 *     → the suggestion is written into the editor with the caret at its end,
 *     and the key is consumed (focus stays in the editor).
 *   - Anything else — text in the editor, Shift+Tab or another modifier, an
 *     open typeahead popover (slash, mentions), no suggestion — falls
 *     through, so Tab keeps its "leave the editor" meaning.
 *
 * Nothing is sent: the user reads, edits and sends it as their own text.
 */

import { useEffect, useRef } from "react";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { $getRoot, COMMAND_PRIORITY_HIGH, KEY_TAB_COMMAND } from "lexical";
import { $seedInitialValue } from "../internal/insertText";

interface Props {
  suggestion?: string;
}

export function SuggestionPlugin({ suggestion }: Props) {
  const [editor] = useLexicalComposerContext();
  // Read through a ref so a new suggestion doesn't re-register the command.
  const suggestionRef = useRef(suggestion);
  suggestionRef.current = suggestion;

  useEffect(() => {
    return editor.registerCommand(
      KEY_TAB_COMMAND,
      (event) => {
        const text = suggestionRef.current?.trim();
        if (!text || !event) return false;
        if (event.shiftKey || event.altKey || event.ctrlKey || event.metaKey) return false;
        // A typeahead popover owns Tab while it's open.
        if (document.querySelector('[data-composer-popover="open"]')) return false;
        const empty = editor.getEditorState().read(() => $getRoot().getTextContent() === "");
        if (!empty) return false;
        event.preventDefault();
        editor.update(() => {
          $seedInitialValue(text);
        });
        return true;
      },
      COMMAND_PRIORITY_HIGH,
    );
  }, [editor]);

  return null;
}
