import { useContext, useState } from 'react';
import { SurveyContext } from '../SurveyContext';
import { QUESTION_TYPES } from '../surveyReducer';
import styles from '../StudentWork.module.css';

function OptionRow({ questionId, option, index, canDelete }) {
  const { dispatch } = useContext(SurveyContext);
  const [workingOption, setWorkingOption] = useState(option);

  const handleSaveOption = () => {
    if (!workingOption.trim()) return;
    dispatch({
      type: 'UPDATE_OPTION_TEXT',
      payload: {
        questionId,
        optionIndex: index,
        newText: workingOption.trim(),
      },
    });
  };

  const handleDeleteOption = () => {
    dispatch({
      type: 'DELETE_OPTION_FROM_QUESTION',
      payload: { questionId, optionIndex: index },
    });
  };

  return (
    <li className={styles['option-item']}>
      <input
        type="text"
        value={workingOption}
        onChange={(e) => setWorkingOption(e.target.value)}
        className={styles['option-input']}
      />
      <div className={styles['option-actions']}>
        <button
          type="button"
          onClick={handleSaveOption}
          className={styles['option-edit-btn']}
        >
          Save
        </button>
        <button
          type="button"
          onClick={handleDeleteOption}
          disabled={!canDelete}
          className={styles['option-delete-btn']}
        >
          Delete
        </button>
      </div>
    </li>
  );
}

export function QuestionItem({ question }) {
  const { state, dispatch } = useContext(SurveyContext);
  const [workingText, setWorkingText] = useState(question.question);
  const [newOptionText, setNewOptionText] = useState('');

  const isEditing = state.ui.editingQuestionId === question.id;
  const isMultipleChoice = question.type === QUESTION_TYPES.MULTIPLE_CHOICE;

  const formatQuestionType = (type) => {
    return type
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join('-');
  };

  const handleEdit = () => {
    if (isEditing) {
      dispatch({ type: 'SET_EDITING_QUESTION', payload: { questionId: null } });
      return;
    }
    setWorkingText(question.question);
    setNewOptionText('');
    dispatch({
      type: 'SET_EDITING_QUESTION',
      payload: { questionId: question.id },
    });
  };

  const handleSave = () => {
    if (!workingText.trim()) return;
    dispatch({
      type: 'UPDATE_QUESTION_TEXT',
      payload: { id: question.id, newText: workingText.trim() },
    });
    dispatch({ type: 'SET_EDITING_QUESTION', payload: { questionId: null } });
  };

  const handleCancel = () => {
    setWorkingText(question.question);
    dispatch({ type: 'SET_EDITING_QUESTION', payload: { questionId: null } });
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this question?')) {
      dispatch({ type: 'DELETE_QUESTION', payload: { id: question.id } });
    }
  };

  const handleAddOption = () => {
    if (!newOptionText.trim()) return;
    dispatch({
      type: 'ADD_OPTION_TO_QUESTION',
      payload: { questionId: question.id, optionText: newOptionText.trim() },
    });
    setNewOptionText('');
  };

  return (
    <div className={styles['question-item']}>
      <div className={styles['question-header']}>
        <span className={styles['question-type']}>
          Question Type: {formatQuestionType(question.type)}
        </span>
        <div className={styles['question-actions']}>
          <button className={styles['edit-btn']} onClick={handleEdit}>
            {isEditing ? 'Cancel' : 'Edit'}
          </button>
          <button className={styles['delete-btn']} onClick={handleDelete}>
            Delete
          </button>
        </div>
      </div>

      <div className={styles['question-content']}>
        {isEditing ? (
          <div className={styles['title-edit']}>
            <input
              type="text"
              value={workingText}
              onChange={(e) => setWorkingText(e.target.value)}
              className={styles['option-input']}
            />
            <div className={styles['title-actions']}>
              <button onClick={handleSave} className={styles['save-btn']}>
                Save
              </button>
              <button onClick={handleCancel} className={styles['cancel-btn']}>
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <h3>{question.question}</h3>
        )}
      </div>

      {isMultipleChoice && (
        <div className={styles['options-section']}>
          <h4>Answer Options:</h4>
          <ul>
            {question.options.map((option, index) =>
              isEditing ? (
                <OptionRow
                  key={`${index}-${option}`}
                  questionId={question.id}
                  option={option}
                  index={index}
                  canDelete={question.options.length > 2}
                />
              ) : (
                <li key={index} className={styles['option-item']}>
                  <span className={styles['option-text']}>{option}</span>
                </li>
              )
            )}
          </ul>

          {isEditing && (
            <div className={styles['add-option']}>
              <input
                type="text"
                value={newOptionText}
                onChange={(e) => setNewOptionText(e.target.value)}
                placeholder="New option..."
              />
              <button
                type="button"
                onClick={handleAddOption}
                className={styles['add-option-btn']}
              >
                + Add Option
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
