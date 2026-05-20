/**
 * projectModel.js
 * Plain-object schemas for GENEOScript internal data model.
 * No ORM — data lives in localStorage on the client; backend is stateless.
 */

/** @returns {Node} */
function createNode(id = '') {
  return { id, name: '', age: null, gender: '', generation: '', status: '' }
}

/** @returns {Relation} */
function createRelation(from = '', type = '', to = '') {
  return { from, type, to }
}

/** @returns {Project} */
function createProject(projectName = 'Family Tree') {
  return {
    projectName,
    version: '1.0',
    nodes: [],
    relations: [],
    settings: { theme: 'dark' },
  }
}

module.exports = { createNode, createRelation, createProject }
