import { beforeEach, describe, expect, it } from 'vitest';
import { TestBed } from '@angular/core/testing';
import {
  mockQASet1,
  mockQASet2with1SubQuestion,
} from 'src/app/mocks/q-a-set.mock';
import type { QASet } from 'src/app/models/qa-set.model';

import { SearchService } from './search.service';

describe('SearchService', () => {
  let service: SearchService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SearchService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return a safe query, when any query is provided', () => {
    // Arrange
    const testQueries = [
      '',
      '1',
      'test',
      'unsafe?',
      'un([a-z]+)e!',
      '?test',
      '   test   test  ',
      'test.test',
      'tést',
      'dæbürr',
    ];
    const resultQueries = [
      '',
      '',
      'test',
      'unsafe',
      'un a-z e!',
      'test',
      'test test',
      'test.test',
      'test',
      'daeburr',
    ];

    // Act
    testQueries.forEach((testQuery, index: number) => {
      const result = service.sanitizeSearchQuery(testQuery);

      // Assert
      expect(result).toEqual(resultQueries[index]);
    });
  });

  it('should return no results, when empty source is provided', () => {
    // Arrange
    const testQuery = 'test';
    const source: QASet[] = [];

    // Act
    service.setSource(source);
    const result = service.query(testQuery);

    // Assert
    expect(result).toEqual([]);
  });

  it('should return no results, when no query is provided', () => {
    // Arrange
    const testQuery = '';
    const source = [mockQASet1];

    // Act
    service.setSource(source);
    const result = service.query(testQuery);

    // Assert
    expect(result).toEqual([]);
  });

  it('should return results, when query matches text of question', () => {
    // Arrange
    const testQuery = 'test-question';
    const testMatch = {
      ...mockQASet1,
      id: 1,
      question: 'test-question 1',
    };
    const source = [
      { ...mockQASet1, id: 4 },
      mockQASet2with1SubQuestion,
      testMatch,
    ];

    // Act
    service.setSource(source);
    const result = service.query(testQuery);

    // Assert
    expect(result).toEqual([testMatch]);
    expect(result.length).toBe(1);
  });

  it('should return results, when query matches text of answer', () => {
    // Arrange
    const testQuery = 'test-answer';
    const testMatch = {
      ...mockQASet1,
      id: 1,
      answer: 'test-answer 1',
    };
    const source = [
      { ...mockQASet1, id: 4 },
      mockQASet2with1SubQuestion,
      testMatch,
    ];

    // Act
    service.setSource(source);
    const result = service.query(testQuery);

    // Assert
    expect(result).toEqual([testMatch]);
    expect(result.length).toBe(1);
  });

  it.each(['"SubQuestion B-1"', '"Answer B-1"'])(
    'should return the parent when only a sub-question matches %s',
    (query) => {
      service.setSource([mockQASet1, mockQASet2with1SubQuestion]);

      expect(service.query(query)).toEqual([mockQASet2with1SubQuestion]);
    },
  );

  it('should return the parent only once when both it and a child match', () => {
    service.setSource([mockQASet2with1SubQuestion]);

    expect(service.query('Question')).toEqual([mockQASet2with1SubQuestion]);
  });

  it('should match accented text and keep the original spelling', () => {
    const parent = { ...mockQASet2with1SubQuestion, question: 'Café' };
    service.setSource([parent]);

    expect(service.query('cafe')).toEqual([parent]);
  });

  it('should ignore matches in hidden sub-questions or under hidden parents', () => {
    const parent = mockQASet2with1SubQuestion;
    service.setSource([
      {
        ...parent,
        children: [{ ...parent.children[0], isVisible: false }],
      },
      { ...parent, id: 4, isVisible: false },
    ]);

    expect(service.query('SubQuestion')).toEqual([]);
  });

  it('should return results, when query matches text of answer regardless of upper/lowercase', () => {
    // Arrange
    const testQuery = 'Test-ANSWER';
    const testMatch1 = {
      ...mockQASet1,
      answer: 'test-answer 1',
      id: 1,
    };
    const testMatch2 = {
      ...mockQASet1,
      answer: 'TEST-ANSWER 2',
      id: 4,
    };
    const source = [
      { ...mockQASet1, id: 5 },
      mockQASet2with1SubQuestion,
      testMatch1,
      testMatch2,
    ];

    // Act
    service.setSource(source);
    const result = service.query(testQuery);

    // Assert
    expect(result).toEqual([testMatch1, testMatch2]);
    expect(result.length).toBe(2);
  });

  it('should return results, when separate keywords in query match text of answer', () => {
    // Arrange
    const testQuery = 'keyword-X keyword-B';
    const testMatch1 = {
      ...mockQASet1,
      id: 1,
      answer: 'keyword-X keyword-Y keyword-Z',
    };
    const testMatch2 = {
      ...mockQASet1,
      id: 4,
      answer: 'keyword-A keyword-B keyword-C',
    };
    const testMatch3 = {
      ...mockQASet1,
      id: 5,
      answer: 'keyword-A keyword-B keyword-X',
    };
    const source = [
      { ...mockQASet1, id: 6 },
      {
        ...mockQASet1,
        answer: 'keyword-1 keyword-2 keyword-3',
        id: 7,
      },
      testMatch1,
      testMatch2,
      testMatch3,
    ];

    // Act
    service.setSource(source);
    const result = service.query(testQuery);

    // Assert
    expect(result).toEqual([testMatch1, testMatch2, testMatch3]);
    expect(result.length).toBe(3);
  });

  it('should return results, when double-quoted string in query matches exact text of answer', () => {
    // Arrange
    const testQuery = 'test-keyword-1 "keyword-B keyword-C" test-keyword-3';
    const testMatch1 = {
      ...mockQASet1,
      id: 1,
      answer: 'keyword-A keyword-B keyword-C',
    };

    const source = [
      { ...mockQASet1, id: 2 },
      testMatch1,
      {
        ...mockQASet1,
        id: 3,
        answer: 'keyword-C keyword-B keyword-A',
      },
    ];

    // Act
    service.setSource(source);
    const result = service.query(testQuery);

    // Assert
    expect(result).toEqual([testMatch1]);
    expect(result.length).toBe(1);
  });
});
